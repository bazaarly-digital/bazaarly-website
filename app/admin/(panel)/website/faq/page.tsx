'use client'
import ListEditor from '@/components/admin/ListEditor'
import StartingContent from '@/components/admin/StartingContent'
import { PageHead } from '@/components/admin/ui'

export default function FaqPage() {
  return (
    <>
      <PageHead title="Questions (FAQ)" intro="The questions and answers near the bottom of the website." />
      <StartingContent section="web_faqs" noun="questions">
        <section className="card">
          <ListEditor table="web_faqs" noun="question" titleOf={r => String(r.question)} newRow={{ question: '', answer: '' }}
            fields={[
              { key: 'question', label: 'Question', required: true, wide: true },
              { key: 'answer', label: 'Answer', type: 'textarea', required: true },
            ]} />
        </section>
      </StartingContent>
    </>
  )
}
