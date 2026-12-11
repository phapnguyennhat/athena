import { zodResolver } from '@hookform/resolvers/zod';
import { router, useLocalSearchParams } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Keyboard, KeyboardAvoidingView, Platform, useWindowDimensions } from 'react-native';
import { Controller, useForm, useWatch } from 'react-hook-form';

import { useAuth } from '@/auth';
import { DobField } from '@/components/dob-field';
import { Mascot } from '@/components/mascot';
import { ThemeToggle } from '@/components/theme-toggle';
import { Field, type InputRef } from '@/components/form-field';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { toast } from '@/components/toast';
import { ApiError } from '@/lib/api';
import { describeError } from '@/lib/errors';
import { checkEmail, resendVerification, signIn, signUp, verifyEmail } from '@/lib/auth-api';
import {
  signInFormSchema,
  signUpSchema,
  verificationSchema,
  type SignUpForm,
  type VerificationForm,
} from '@/lib/auth-schemas';
import { Pressable, SafeAreaView, ScrollView, Text, TextInput, View } from '@/tw';
type Mode = 'sign-in' | 'sign-up';
function deviceTimezone() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Ho_Chi_Minh';
  } catch {
    return 'Asia/Ho_Chi_Minh';
  }
}

export default function AccountScreen() {
  const { mode: modeParam } = useLocalSearchParams<{ mode?: Mode }>();
  const { setSession } = useAuth();
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const ink = Colors[scheme].text;

  const mode: Mode = modeParam === 'sign-in' ? 'sign-in' : 'sign-up';
  const [step, setStep] = useState<'form' | 'verify'>('form');
  const [busy, setBusy] = useState(false);
  const [resendIn, setResendIn] = useState(0);

  // One form for both modes; the sign-in schema ignores the sign-up-only fields.
  const credentialsForm = useForm<SignUpForm>({
    resolver: zodResolver(mode === 'sign-in' ? signInFormSchema : signUpSchema),
    defaultValues: { email: '', password: '', fullName: '', dateOfBirth: '' },
  });
  const verificationForm = useForm<VerificationForm>({
    resolver: zodResolver(verificationSchema),
    defaultValues: { code: '' },
  });
  const email = useWatch({ control: credentialsForm.control, name: 'email' }) ?? '';
  const passwordRef = useRef<InputRef>(null);
  const nameRef = useRef<InputRef>(null);
  const codeRefs = useRef<(InputRef | null)[]>([]);

  // Sign-up only: look the address up once it is a valid email and typing has paused.
  const [checked, setChecked] = useState<{ email: string; taken: boolean } | null>(null);
  const parsedEmail = signUpSchema.shape.email.safeParse(email);
  const toCheck = mode === 'sign-up' && step === 'form' && parsedEmail.success ? parsedEmail.data : null;
  const checkingEmail = !!toCheck && checked?.email !== toCheck;
  const emailTaken = !!toCheck && checked?.email === toCheck && checked.taken;
  const blocked = busy || checkingEmail || emailTaken;

  useEffect(() => {
    if (!toCheck || checked?.email === toCheck) return;
    const abort = new AbortController();
    let stale = false;
    let timeout: ReturnType<typeof setTimeout>;
    const debounce = setTimeout(async () => {
      timeout = setTimeout(() => abort.abort(), 5000);
      let taken = false;
      try {
        ({ taken } = await checkEmail(toCheck, abort.signal));
      } catch {
        // A failed check must not block sign-up: the server still answers 409 for a taken email.
      }
      if (!stale) setChecked({ email: toCheck, taken });
    }, 500);
    return () => {
      stale = true;
      clearTimeout(debounce);
      clearTimeout(timeout);
      abort.abort();
    };
  }, [toCheck, checked]);

  // Only the four-field sign-up gives the owl's room to the keyboard.
  const [typing, setTyping] = useState(false);
  useEffect(() => {
    const show = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow', () => setTyping(true));
    const hide = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide', () => setTyping(false));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  const [onPassword, setOnPassword] = useState(false);
  const [peeked, setPeeked] = useState(false);

  useEffect(() => {
    if (resendIn <= 0) return;
    const id = setTimeout(() => setResendIn((s) => s - 1), 1000);
    return () => clearTimeout(id);
  }, [resendIn]);

  const showingVerify = step === 'verify';
  const { height } = useWindowDimensions();
  // Shorter screens get a smaller owl, then none: the four fields come first.
  const owlSize = height >= 800 ? 180 : height >= 700 ? 120 : 0;

  const headline = showingVerify ? 'Nhập mã xác minh' : mode === 'sign-in' ? 'Đăng nhập' : 'Tạo tài khoản';

  const body = showingVerify
    ? `Chúng tôi đã gửi mã 6 số tới ${email || 'email của bạn'}.`
    : mode === 'sign-in'
      ? 'Tiếp tục lộ trình bạn đã bắt đầu.'
      : 'Làm quen một chút, rồi mình học cùng nhau.';

  const owlCovers = mode === 'sign-in' && !showingVerify;
  const crowded = typing && mode === 'sign-up' && !showingVerify;
  const showOwl = owlSize > 0 && !crowded;
  const owlMood = showingVerify
    ? 'encourage'
    : owlCovers && onPassword && typing
      ? 'cover'
      : owlCovers && peeked
        ? 'uncover'
        : 'idle';

  const ctaLabel = busy ? 'Đang xử lý…' : showingVerify ? 'Xác minh' : mode === 'sign-in' ? 'Đăng nhập' : 'Tạo tài khoản';

  function switchMode(next: Mode) {
    setStep('form');
    setPeeked(false);
    credentialsForm.clearErrors();
    verificationForm.reset();
    router.setParams({ mode: next });
  }

  async function submitVerification({ code }: VerificationForm) {
    const credentials = credentialsForm.getValues();
    setBusy(true);
    try {
      await verifyEmail({ email: credentials.email.trim().toLowerCase(), code });
      const tokens = await signIn({ email: credentials.email.trim().toLowerCase(), password: credentials.password });
      await setSession(tokens);
      router.replace('/');
    } catch (e) {
      toast.error(humanError(e, 'Mã không đúng hoặc đã hết hạn. Thử lại hoặc gửi mã mới.'));
    } finally {
      setBusy(false);
    }
  }

  async function submitSignIn({ email, password }: SignUpForm) {
    setBusy(true);
    try {
      const tokens = await signIn({ email, password });
      await setSession(tokens);
      router.replace('/');
    } catch (e) {
      if (e instanceof ApiError && e.code === 'email_unverified') {
        setStep('verify');
        verificationForm.reset();
        setResendIn(60);
        toast.info('Email chưa xác minh. Chúng tôi vừa gửi mã mới.');
      } else {
        toast.error(humanError(e, 'Email hoặc mật khẩu chưa đúng.'));
      }
    } finally {
      setBusy(false);
    }
  }

  async function submitSignUp(values: SignUpForm) {
    setBusy(true);
    try {
      await signUp({ ...values, timezone: deviceTimezone() });
      // Verification and resend read the address from the form, so store it trimmed and lowercased.
      credentialsForm.setValue('email', values.email);
      verificationForm.reset();
      setStep('verify');
      setResendIn(60);
    } catch (e) {
      if (e instanceof ApiError && e.status === 409) {
        toast.error('Email đã có người sử dụng');
      } else {
        toast.error(humanError(e, 'Không tạo được tài khoản. Thử lại.'));
      }
    } finally {
      setBusy(false);
    }
  }

  function onPrimary() {
    if (blocked) return;

    if (showingVerify) {
      void verificationForm.handleSubmit(submitVerification)();
      return;
    }

    void credentialsForm.handleSubmit(mode === 'sign-in' ? submitSignIn : submitSignUp)();
  }

  async function onResend() {
    if (resendIn > 0 || busy || !email.trim()) return;
    setBusy(true);
    try {
      await resendVerification({ email: email.trim().toLowerCase() });
      setResendIn(60);
    } catch (e) {
      toast.error(humanError(e, 'Chưa gửi được mã. Thử lại sau.'));
    } finally {
      setBusy(false);
    }
  }

  function onCodeDigit(index: number, raw: string, current: string, onChange: (value: string) => void) {
    const next = current.padEnd(6, ' ').split('');
    const digits = raw.replace(/\D/g, '').slice(0, 6 - index);
    if (digits) {
      for (const [offset, digit] of [...digits].entries()) next[index + offset] = digit;
    } else {
      next[index] = ' ';
    }
    onChange(next.join('').trimEnd());
    if (digits) codeRefs.current[Math.min(index + digits.length, 5)]?.focus();
    else if (index > 0) codeRefs.current[index - 1]?.focus();
  }

  return (
    <SafeAreaView className="flex-1 bg-canvas">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'android' ? 24 : 0}
        style={{ flex: 1 }}>
        <View className="mr-5 ml-5 flex-row items-center justify-between">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Quay lại"
            hitSlop={8}
            onPress={() => {
              if (showingVerify && mode === 'sign-in') {
                setStep('form');
                return;
              }
              if (router.canGoBack()) router.back();
              else router.replace('/welcome');
            }}
            className="h-11 w-11 items-center justify-center rounded-full bg-surface active:opacity-70">
            <SymbolView
              name={{ ios: 'chevron.left', android: 'arrow_back', web: 'arrow_back' }}
              size={18}
              tintColor={ink}
            />
          </Pressable>
          <ThemeToggle />
        </View>

        <ScrollView
          className="flex-1"
          keyboardShouldPersistTaps="handled"
          contentContainerClassName="grow px-5 pb-4"
          contentInsetAdjustmentBehavior="automatic"
          keyboardDismissMode="on-drag">
          {!showOwl ? null : (
            // Pulled up beside the back button; keyed so each screen plays its mood again.
            <View className="-mt-8 items-center">
              <Mascot key={`${mode}-${step}`} mood={owlMood} size={owlSize} />
            </View>
          )}
          <Text
            accessibilityRole="header"
            maxFontSizeMultiplier={1.35}
            className="text-center text-3xl leading-9 font-black tracking-[-0.5px] text-ink">
            {headline}
          </Text>
          {crowded ? null : (
            <Text maxFontSizeMultiplier={1.4} className="mt-1 text-center text-base leading-6 text-ink-muted">
              {body}
            </Text>
          )}

          <View className="mt-4 gap-3">
            {showingVerify ? (
              <Controller
                control={verificationForm.control}
                name="code"
                render={({ field, fieldState }) => (
                  <View className="gap-2">
                    <View className="flex-row justify-between gap-2">
                      {Array.from({ length: 6 }, (_, i) => (
                        <TextInput
                          key={i}
                          ref={(el) => {
                            codeRefs.current[i] = el;
                            if (i === 0) field.ref(el);
                          }}
                          value={field.value[i] === ' ' ? '' : field.value[i] ?? ''}
                          onChangeText={(v) => onCodeDigit(i, v, field.value, field.onChange)}
                          onBlur={field.onBlur}
                          keyboardType="number-pad"
                          textContentType="oneTimeCode"
                          autoComplete="one-time-code"
                          maxLength={6}
                          accessibilityLabel={`Chữ số ${i + 1}`}
                          accessibilityHint={fieldState.error?.message}
                          className={`h-14 flex-1 rounded-[14px] border bg-surface py-3 text-center text-xl font-bold text-ink ${fieldState.error ? 'border-tint-ink' : 'border-line'}`}
                        />
                      ))}
                    </View>
                    {fieldState.error ? (
                      <Text accessibilityLiveRegion="polite" className="text-sm leading-5 text-tint-ink">
                        {fieldState.error.message}
                      </Text>
                    ) : null}
                  </View>
                )}
              />
            ) : null}

            {!showingVerify ? (
              <>
                <Field
                  control={credentialsForm.control}
                  name="email"
                  label="Email"
                  placeholder="Nhập email của bạn"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoComplete="email"
                  textContentType="emailAddress"
                  returnKeyType="next"
                  onSubmitEditing={() => passwordRef.current?.focus()}
                  editable={!busy}
                />
                {checkingEmail || emailTaken ? (
                  <Text accessibilityLiveRegion="polite" className={`-mt-2 text-sm leading-5 ${emailTaken ? 'text-tint-ink' : 'text-ink-muted'}`}>
                    {emailTaken ? 'Email đã có người sử dụng' : 'Đang kiểm tra email…'}
                  </Text>
                ) : null}
                <Field
                  control={credentialsForm.control}
                  name="password"
                  label="Mật khẩu"
                  placeholder={mode === 'sign-in' ? 'Nhập mật khẩu' : 'Tối thiểu 8 ký tự'}
                  secureTextEntry
                  revealable
                  autoCapitalize="none"
                  autoComplete="password"
                  textContentType="password"
                  onFocusChange={(focused) => {
                    setOnPassword(focused);
                    if (focused) setPeeked(true);
                  }}
                  returnKeyType={mode === 'sign-in' ? 'go' : 'next'}
                  onSubmitEditing={mode === 'sign-in' ? onPrimary : () => nameRef.current?.focus()}
                  inputRef={passwordRef}
                  editable={!busy}
                />
              </>
            ) : null}

            {!showingVerify && mode === 'sign-up' ? (
              <>
                <Field
                  control={credentialsForm.control}
                  name="fullName"
                  label="Họ và tên"
                  placeholder="Nguyễn Minh Anh"
                  autoCapitalize="words"
                  autoComplete="name"
                  textContentType="name"
                  returnKeyType="done"
                  inputRef={nameRef}
                  editable={!busy}
                />
                <Controller
                  control={credentialsForm.control}
                  name="dateOfBirth"
                  render={({ field, fieldState }) => (
                    <View className="gap-1.5">
                      <DobField
                        value={field.value}
                        onChange={field.onChange}
                        onBlur={field.onBlur}
                        inputRef={field.ref}
                        error={fieldState.error?.message}
                        editable={!busy}
                      />
                      {fieldState.error ? (
                        <Text accessibilityLiveRegion="polite" className="text-sm leading-5 text-tint-ink">
                          {fieldState.error.message}
                        </Text>
                      ) : null}
                    </View>
                  )}
                />
              </>
            ) : null}
          </View>

          {showingVerify ? (
            <Pressable
              accessibilityRole="button"
              disabled={resendIn > 0 || busy}
              onPress={onResend}
              className="mt-4 min-h-11 justify-center active:opacity-70">
              <Text className={`text-base ${resendIn > 0 ? 'text-ink-muted' : 'font-semibold text-tint-ink'}`}>
                {resendIn > 0 ? `Gửi lại mã sau ${resendIn}s` : 'Gửi lại mã'}
              </Text>
            </Pressable>
          ) : null}

        </ScrollView>

        <View className="mr-5 mb-2 ml-5 gap-1">
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled: blocked }}
            disabled={blocked}
            onPress={onPrimary}
            android_ripple={{ color: 'rgba(14, 14, 16, 0.18)' }}
            className={`min-h-14 flex-row items-center justify-center gap-2 overflow-hidden rounded-[28px] bg-tint ${blocked ? 'opacity-50' : 'ios:active:opacity-80'}`}>
            {busy ? <ActivityIndicator color="#0E0E10" /> : null}
            <Text className="text-base font-bold text-on-tint">{ctaLabel}</Text>
          </Pressable>

          {!showingVerify && !typing ? (
            <Pressable
              accessibilityRole="button"
              onPress={() => switchMode(mode === 'sign-in' ? 'sign-up' : 'sign-in')}
              className="min-h-12 items-center justify-center active:opacity-70">
              <Text className="text-base text-ink-muted">
                {mode === 'sign-in' ? (
                  <>
                    Chưa có tài khoản? <Text className="font-semibold text-tint-ink">Tạo tài khoản</Text>
                  </>
                ) : (
                  <>
                    Đã có tài khoản? <Text className="font-semibold text-tint-ink">Đăng nhập</Text>
                  </>
                )}
              </Text>
            </Pressable>
          ) : null}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// Server messages are English: a 4xx gets this screen's Vietnamese copy; 429, 5xx and network get the shared copy.
function humanError(e: unknown, fallback: string) {
  if (e instanceof ApiError ? e.status === 429 || e.status >= 500 : e instanceof TypeError) return describeError(e);
  return fallback;
}
