import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card } from '@/components/ui/Card'
import { Chip } from '@/components/ui/Chip'
import { Button } from '@/components/ui/Button'
import { inputClass } from '@/components/ui/inputClass'
import { clsx } from '@/lib/clsx'
import { buildFixtureSession } from './fixtures'
import type { DraftSession, SessionCheckin } from './types'

const sessionOptions: { value: DraftSession['sessionType']; label: string }[] = [
  { value: 'upper', label: 'Upper body' },
  { value: 'lower', label: 'Lower body' },
  { value: 'cardio', label: 'Cardio & conditioning' },
]

export function StageSelect() {
  const navigate = useNavigate()
  const [sessionType, setSessionType] = useState<DraftSession['sessionType']>('upper')
  const [custom, setCustom] = useState('')
  const [checkin, setCheckin] = useState<SessionCheckin>({
    energy: 3,
    soreness: 2,
    hipDiscomfort: 0,
    availableMinutes: 45,
    equipmentNotes: '',
  })

  function handleGenerate() {
    // Until generate_workout (build step 10) is wired up, use the static fixture —
    // same DraftSession shape, so swapping the source later needs no UI change here.
    const draft = buildFixtureSession(sessionType)
    navigate('/train/preview', { state: { draft, checkin, custom } })
  }

  return (
    <div className="flex flex-col gap-6 p-4 pb-24">
      <h1 className="font-display text-2xl font-semibold">Train</h1>

      <section>
        <p className="mb-3 text-xs font-medium tracking-wide text-text-secondary uppercase">Choose a session</p>
        <div className="flex flex-wrap gap-2">
          {sessionOptions.map((opt) => (
            <Chip key={opt.value} active={sessionType === opt.value} onClick={() => setSessionType(opt.value)}>
              {opt.label}
            </Chip>
          ))}
        </div>
        <textarea
          value={custom}
          onChange={(e) => setCustom(e.target.value)}
          placeholder="Or describe a custom session…"
          rows={2}
          className={clsx('mt-3 w-full resize-none p-3 text-sm', inputClass)}
        />
      </section>

      <Card>
        <p className="mb-4 text-xs font-medium tracking-wide text-text-secondary uppercase">Quick check-in</p>
        <div className="flex flex-col gap-4">
          <CheckinSlider
            label="Energy"
            value={checkin.energy}
            onChange={(v) => setCheckin((c) => ({ ...c, energy: v }))}
          />
          <CheckinSlider
            label="Soreness"
            value={checkin.soreness}
            onChange={(v) => setCheckin((c) => ({ ...c, soreness: v }))}
          />
          <CheckinSlider
            label="Hip discomfort"
            value={checkin.hipDiscomfort}
            onChange={(v) => setCheckin((c) => ({ ...c, hipDiscomfort: v }))}
          />
          <label className="flex items-center justify-between text-sm text-text-primary">
            Available minutes
            <input
              type="number"
              value={checkin.availableMinutes}
              onChange={(e) => setCheckin((c) => ({ ...c, availableMinutes: Number(e.target.value) }))}
              className={clsx('h-touch-sm w-20 px-2 text-center font-mono', inputClass)}
            />
          </label>
        </div>
      </Card>

      <Button onClick={handleGenerate}>Review workout</Button>
    </div>
  )
}

function CheckinSlider({
  label,
  value,
  onChange,
}: {
  label: string
  value: number
  onChange: (v: number) => void
}) {
  return (
    <label className="flex flex-col gap-1 text-sm text-text-primary">
      <span className="flex justify-between">
        <span>{label}</span>
        <span className="font-mono text-text-secondary">{value}/5</span>
      </span>
      <input
        type="range"
        min={0}
        max={5}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="accent-accent"
      />
    </label>
  )
}
