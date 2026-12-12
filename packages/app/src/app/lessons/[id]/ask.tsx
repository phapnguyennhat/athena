import { useLocalSearchParams } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useRef, useState, type ComponentRef } from 'react';
import { KeyboardAvoidingView, ScrollView as RNScrollView } from 'react-native';

import { Mascot, type Mood } from '@/components/mascot';
import { Retry } from '@/components/retry';
import { ScreenHeader } from '@/components/screen-header';
import { LessonBodySkeleton } from '@/components/skeleton';
import { toast } from '@/components/toast';
import { TypingDots } from '@/components/typing-bubble';
import { useLoad } from '@/hooks/use-load';
import { askQuestion, getQuestions, type LessonMessage } from '@/lib/learning-api';
import { Pressable, SafeAreaView, Text, TextInput, View, useCSSVariable } from '@/tw';

const STARTERS = ['Giải thích dễ hiểu hơn', 'Cho thêm ví dụ', 'Chỗ nào hay bị nhầm?'];

// The owl's canvas is mostly margin, so the avatar box is smaller than the clip and lets it overflow.
function OwlAvatar({ mood }: { mood?: Mood }) {
  return (
    <View className="h-10 w-9 items-center justify-center">
      <Mascot mood={mood} size={60} />
    </View>
  );
}

function Bubble({ role, content }: LessonMessage) {
  const mine = role === 'user';
  const bubble = (
    <View className={`max-w-[85%] rounded-3xl px-4 py-2.5 ${mine ? 'self-end rounded-br-md bg-tint' : 'rounded-bl-md border border-line bg-surface'}`}>
      <Text selectable className={`text-[16px] leading-6 ${mine ? 'text-on-tint' : 'text-ink'}`}>
        {content}
      </Text>
    </View>
  );
  return mine ? (
    bubble
  ) : (
    <View className="flex-row items-end gap-2 self-start">
      <OwlAvatar />
      {bubble}
    </View>
  );
}

export default function AskScreen() {
  const { id, title } = useLocalSearchParams<{ id: string; title?: string }>();
  const { data: messages, setData, error, reload } = useLoad(() => getQuestions(id));
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const scroller = useRef<ComponentRef<typeof RNScrollView>>(null);
  const muted = useCSSVariable('--color-ink-muted');
  const onTint = useCSSVariable('--color-on-tint');

  const send = async (content: string) => {
    const value = content.trim();
    if (!value || sending || !messages) return;
    const before = messages;
    setData([...before, { role: 'user', content: value }]);
    setText('');
    setSending(true);
    try {
      const { reply } = await askQuestion(id, value);
      setData((ms) => [...(ms ?? []), { role: 'assistant', content: reply }]);
    } catch (e) {
      toast.fromError(e);
      setData(before);
      // Give the text back unless the user already started typing something new.
      setText((t) => t || value);
    } finally {
      setSending(false);
    }
  };

  const canSend = !!text.trim() && !sending && !!messages;

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top', 'bottom']}>
      {/* Edge-to-edge Android no longer resizes the window for the keyboard, so pad on both platforms. */}
      <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
        <ScreenHeader title="Cú Athena" subtitle={title ? `Đang xem: ${title}` : undefined} leading={<OwlAvatar />} />
        <RNScrollView
          ref={scroller}
          style={{ flex: 1 }}
          keyboardShouldPersistTaps="handled"
          onContentSizeChange={() => scroller.current?.scrollToEnd()}
          contentContainerStyle={{ gap: 12, paddingHorizontal: 20, paddingVertical: 16 }}>
          {!messages ? (
            error ? <Retry onPress={reload} /> : <LessonBodySkeleton />
          ) : messages.length === 0 ? (
            <View className="gap-2.5">
              <Text className="text-[15px] leading-[22px] text-ink-muted">Mình là Cú Athena. Bài này chưa rõ chỗ nào, cứ hỏi mình nhé.</Text>
              {STARTERS.map((s) => (
                <Pressable
                  key={s}
                  accessibilityRole="button"
                  onPress={() => send(s)}
                  className="min-h-14 justify-center rounded-[18px] border-2 border-b-4 border-line bg-surface px-4 py-2.5 active:opacity-70">
                  <Text className="text-[16px] font-bold text-ink">{s}</Text>
                </Pressable>
              ))}
            </View>
          ) : (
            messages.map((m, i) => <Bubble key={i} {...m} />)
          )}
          {sending ? (
            <View className="flex-row items-end gap-2 self-start">
              <OwlAvatar mood="note" />
              <View className="rounded-3xl rounded-bl-md border border-line bg-surface px-4 py-2.5">
                <TypingDots />
              </View>
            </View>
          ) : null}
        </RNScrollView>
        <View className="mx-4 mb-2 flex-row items-end gap-2 rounded-[26px] border border-line bg-surface py-1.5 pr-1.5 pl-4">
          <TextInput
            value={text}
            onChangeText={setText}
            onSubmitEditing={() => send(text)}
            returnKeyType="send"
            submitBehavior="submit"
            multiline
            maxLength={500}
            placeholder="Nhập câu hỏi…"
            placeholderTextColor={muted as string}
            accessibilityLabel="Câu hỏi"
            className="max-h-32 min-h-10 flex-1 py-2 text-[16px] text-ink"
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Gửi"
            accessibilityState={{ disabled: !canSend }}
            disabled={!canSend}
            onPress={() => send(text)}
            className={`h-10 w-10 items-center justify-center rounded-full ${canSend ? 'bg-tint' : 'bg-well'}`}>
            <SymbolView
              name={{ ios: 'arrow.up', android: 'arrow_upward', web: 'arrow_upward' }}
              size={18}
              weight="bold"
              tintColor={(canSend ? onTint : muted) as string}
            />
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
