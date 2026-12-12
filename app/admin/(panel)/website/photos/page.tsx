'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { supabaseBrowser } from '@/lib/supabase/browser'
import ListEditor from '@/components/admin/ListEditor'
import { PageHead, useToast } from '@/components/admin/ui'

// Photos upload to Cloudinary (the same image service the shops use) with an
// unsigned upload preset. Cloud name and preset are set below the list.
export default function PhotosPage() {
  const toast = useToast()
  const [cloud, setCloud] = useState<{ name: string; preset: string } | null>(null)
  useEffect(() => {
    supabaseBrowser().from('web_settings').select('key,value').in('key', ['cloudinary_cloud_name', 'cloudinary_upload_preset']).then(({ data }) => {
      const m = Object.fromEntries(((data || []) as { key: string; value: string }[]).map(r => [r.key, r.value]))
      setCloud({ name: m.cloudinary_cloud_name || '', preset: m.cloudinary_upload_preset || '' })
    })
  }, [])

  const upload = cloud?.name && cloud.preset ? async (file: File): Promise<string | null> => {
    if (file.size > 8 * 1024 * 1024) { toast('Please choose a photo smaller than 8 MB', 'err'); return null }
    const fd = new FormData()
    fd.append('file', file); fd.append('upload_preset', cloud.preset); fd.append('folder', 'bazaarly/website')
    try {
      const res = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(cloud.name)}/image/upload`, { method: 'POST', body: fd })
      const data = await res.json()
      if (!data.secure_url) { toast(data.error?.message || 'Upload failed', 'err'); return null }
      return data.secure_url as string
    } catch { toast('Upload failed. Check the internet connection.', 'err'); return null }
  } : undefined

  return (
    <>
      <PageHead title="Photos of our work" intro="Shown in an “Our work” section on the website. The section appears once at least one photo is shown." />
      {cloud && !upload && <p className="note warn" style={{ marginBottom: 14 }}>Photo uploads are not set up yet, so paste photo addresses for now. To upload from your phone or computer, fill in the Cloudinary details on the <Link href="/admin/account#uploads">My account &amp; team</Link> page.</p>}
      <section className="card">
        <ListEditor table="web_photos" noun="photo" upload={upload}
          titleOf={r => String(r.shop_name || r.caption || 'Photo')} subtitleOf={r => String(r.shop_name ? r.caption : '')}
          newRow={{ image_url: '', caption: '', shop_name: '', link_url: '' }}
          emptyText="No photos yet. Add your first one below."
          fields={[
            { key: 'image_url', label: 'Photo', type: 'image', required: true },
            { key: 'shop_name', label: 'Shop name' },
            { key: 'caption', label: 'What we did', hint: 'e.g. Online store and Google listing' },
            { key: 'link_url', label: 'Link (optional)', type: 'url', hint: 'e.g. their online store, starting with https://' },
          ]} />
      </section>
    </>
  )
}
