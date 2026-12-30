'use client';

import { Camera } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

import { describeError } from '@/lib/errors';
import { uploadAvatar, type Me } from '@/lib/learning-api';

const initials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(-2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();

/** Center square, shrunk to a 512px JPEG. */
async function toAvatarJpeg(file: File): Promise<Blob> {
  const image = await createImageBitmap(file);
  const side = Math.min(image.width, image.height);
  const size = Math.min(side, 512);
  const canvas = new OffscreenCanvas(size, size);
  canvas.getContext('2d')!.drawImage(image, (image.width - side) / 2, (image.height - side) / 2, side, side, 0, 0, size, size);
  return canvas.convertToBlob({ type: 'image/jpeg', quality: 0.8 });
}

export function Avatar({ me, onChange }: { me: Me; onChange: (me: Me) => void }) {
  const [busy, setBusy] = useState(false);
  const pick = async (file?: File) => {
    if (!file) return;
    setBusy(true);
    try {
      onChange(await uploadAvatar(await toAvatarJpeg(file)));
      toast.success('Đã đổi ảnh đại diện.');
    } catch (e) {
      toast.error(describeError(e));
    } finally {
      setBusy(false);
    }
  };
  return (
    <label className={`has-focus-visible:ring-ring relative shrink-0 cursor-pointer rounded-full has-focus-visible:ring-2 ${busy ? 'opacity-50' : ''}`}>
      <span className="bg-tint text-on-tint flex size-16 items-center justify-center overflow-hidden rounded-full text-2xl font-black">
        {me.avatarUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- short-lived signed S3 URL.
          <img src={me.avatarUrl} alt="" className="size-full object-cover" />
        ) : (
          initials(me.fullName)
        )}
      </span>
      <span className="bg-card absolute -right-1 -bottom-1 flex size-7 items-center justify-center rounded-full border">
        <Camera className="size-3.5" />
      </span>
      <input
        type="file"
        accept="image/*"
        aria-label="Đổi ảnh đại diện"
        disabled={busy}
        className="sr-only"
        onChange={(e) => {
          pick(e.target.files?.[0]);
          e.target.value = '';
        }}
      />
    </label>
  );
}
