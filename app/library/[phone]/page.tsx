import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PhoneLibraryClient } from '@/app/library/phone-library-client';
import { isPhoneSlug } from '@/app/lib/video-library/phone';

type PageProps = { params: Promise<{ phone: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { phone } = await params;
  return {
    title: `${phone} videos`,
    description: 'Phone video queue',
  };
}

export default async function PhoneLibraryPage({ params }: PageProps) {
  const { phone } = await params;
  if (!isPhoneSlug(phone)) notFound();
  return <PhoneLibraryClient phone={phone} />;
}
