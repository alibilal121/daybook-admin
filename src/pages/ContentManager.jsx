import { useState, useEffect } from 'react'
import { useLocale } from '../contexts/LocaleContext';
import api from '../api/client'
import { toast } from 'react-toastify'

// Default prompts (will be loaded from API eventually)
const DEFAULT_PROMPTS = [
  "What's one idea outside your field that surprised you this week?",
  "If you had one free afternoon for pure curiosity, what would you read?",
  "What's a question a student asked recently that you didn't fully answer?",
  "What part of your work would you still do even if no one graded or funded it?",
  "What's one paper or talk you've been meaning to get to?",
  "Who in your field do you actually enjoy reading, and why?",
  "What's a small experiment or proof you could try just to see what happens?",
  "What did you believe five years ago about your field that you don't anymore?",
  "What's the most interesting wrong answer you've seen a student give?",
  "If you taught a one-off guest lecture tomorrow, what would you want to say?",
  "What's a tool or method from a totally different field that might apply to yours?",
  "What's one thing about your subject that still genuinely surprises you?",
  "What conversation with a colleague are you overdue for?",
  "What's the smallest possible version of a project you've been putting off?"
]

export default function ContentManager() {
  const { t } = useLocale();
  const [prompts, setPrompts] = useState(DEFAULT_PROMPTS)
  const [newPrompt, setNewPrompt] = useState('')
  const [editingIndex, setEditingIndex] = useState(null)
  const [editingText, setEditingText] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    // Fetch prompts from API if available, else use defaults
    const fetchPrompts = async () => {
      try {
        const res = await api.get('/admin/content/prompts')
        if (res.data && res.data.length) setPrompts(res.data)
      } catch (err) {
        // Use defaults if API not ready
      }
    }
    fetchPrompts()
  }, [])

  const savePrompts = async () => {
    setLoading(true)
    try {
      await api.post('/admin/content/prompts', { prompts })
      toast.success('Prompts saved successfully')
    } catch (err) {
      toast.error('Failed to save prompts')
    } finally {
      setLoading(false)
    }
  }

  const addPrompt = () => {
    if (newPrompt.trim()) {
      setPrompts([...prompts, newPrompt.trim()])
      setNewPrompt('')
    }
  }

  const deletePrompt = (index) => {
    setPrompts(prompts.filter((_, i) => i !== index))
  }

  const startEdit = (index) => {
    setEditingIndex(index)
    setEditingText(prompts[index])
  }

  const saveEdit = () => {
    if (editingText.trim()) {
      const updated = [...prompts]
      updated[editingIndex] = editingText.trim()
      setPrompts(updated)
      setEditingIndex(null)
      setEditingText('')
    }
  }

  const cancelEdit = () => {
    setEditingIndex(null)
    setEditingText('')
  }

  return (
    <div>
      <h2 className="text-2xl font-extrabold tracking-tight mb-6">{t('admin.auto.content_manager')}</h2>
      
      <div className="bg-white shadow rounded-lg p-6 mb-6">
        <h3 className="text-lg font-semibold mb-4">{t('admin.auto.daily_reflection_prompts')}</h3>
        <p className="text-sm text-slate mb-4">{t('admin.auto.these_prompts_rotate_daily_add_edit_or_remove_prompts_as_nee')}</p>
        
        <div className="flex gap-2 mb-4">
          <input
            type="text"
            value={newPrompt}
            onChange={(e) => setNewPrompt(e.target.value)}
            placeholder={t('admin.auto.add_a_new_prompt')}
            className="flex-1 px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
          />
          <button
            onClick={addPrompt}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Add
          </button>
        </div>

        <ul className="divide-y divide-gray-200">
          {prompts.map((prompt, index) => (
            <li key={index} className="py-3 flex items-center gap-3">
              {editingIndex === index ? (
                <>
                  <input
                    type="text"
                    value={editingText}
                    onChange={(e) => setEditingText(e.target.value)}
                    className="flex-1 px-3 py-1 border rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                  <button onClick={saveEdit} className="px-3 py-1 bg-green-600 text-white rounded-lg hover:bg-green-700">{t('admin.auto.save')}</button>
                  <button onClick={cancelEdit} className="px-3 py-1 bg-gray-300 text-ink rounded-lg hover:bg-gray-400">{t('admin.auto.cancel')}</button>
                </>
              ) : (
                <>
                  <span className="flex-1 text-sm">{prompt}</span>
                  <button onClick={() => startEdit(index)} className="text-blue-600 hover:text-blue-800 text-sm">{t('admin.auto.edit')}</button>
                  <button onClick={() => deletePrompt(index)} className="text-red-600 hover:text-red-800 text-sm">{t('admin.auto.delete')}</button>
                </>
              )}
            </li>
          ))}
        </ul>
        <button
          onClick={savePrompts}
          disabled={loading}
          className="mt-4 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
        >
          {loading ? 'Saving...' : 'Save All Prompts'}
        </button>
      </div>

      <div className="bg-white shadow rounded-lg p-6">
        <h3 className="text-lg font-semibold mb-4">{t('admin.auto.system_messages')}</h3>
        <p className="text-slate">{t('admin.auto.feature_coming_soon_manage_announcements_and_notifications')}</p>
      </div>
    </div>
  )
}
