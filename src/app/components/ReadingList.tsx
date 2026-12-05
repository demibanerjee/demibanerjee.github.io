import React, { useEffect, useState } from 'react';
import { ExternalLink, Plus, X } from 'lucide-react';
import { Paper } from '@/data/mockData';
import { api } from '@/lib/api';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { AuthModal } from '@/app/components/AuthModal';
import { toast } from 'sonner';

export const ReadingList = () => {
  const [papers, setPapers] = useState<Paper[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'All' | 'Reading' | 'Completed' | 'To Read'>('All');
  const [isAdding, setIsAdding] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [verifiedUid, setVerifiedUid] = useState<string | null>(null);
  const [newPaper, setNewPaper] = useState<Partial<Paper>>({
    title: '', authors: '', journal: '', year: new Date().getFullYear().toString(), status: 'To Read', notes: ''
  });

  useEffect(() => { loadPapers(); }, []);

  const loadPapers = async () => {
    try {
      const data = await api.getPapers();
      setPapers(data.length > 0 ? data : []);
    } catch (error) {
      console.error('Failed to load papers', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddClick = () => {
    if (verifiedUid) setIsAdding(!isAdding);
    else setIsAuthOpen(true);
  };

  const handleAuthSuccess = (uid: string) => {
    setVerifiedUid(uid);
    setIsAuthOpen(false);
    setIsAdding(true);
    toast.success('Identity verified for session');
  };

  const handleAddPaper = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPaper.title || !verifiedUid) return;
    try {
      await api.createPaper(newPaper, verifiedUid);
      setIsAdding(false);
      setNewPaper({ title: '', authors: '', journal: '', year: new Date().getFullYear().toString(), status: 'To Read', notes: '' });
      await loadPapers();
      toast.success('Paper added successfully');
    } catch (error: any) {
      console.error('Failed to add paper', error);
      if (error.message.includes('Unauthorized')) {
        toast.error('Invalid UID. Access denied.');
        setVerifiedUid(null);
      } else toast.error('Failed to add paper');
    }
  };

  const filteredPapers = filter === 'All' ? papers : papers.filter((p) => p.status === filter);

  return (
    <>
      <AuthModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} onSuccess={handleAuthSuccess} />
      <section id="reading-list" className="py-20 bg-white border-t border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 mb-8">
            <div>
              <div className="accent-text text-xs font-extrabold uppercase tracking-[.16em] mb-2">Personal paper tracker</div>
              <h2 className="text-3xl font-black tracking-tight text-slate-900">Reading list</h2>
              <p className="text-sm text-slate-500 mt-2">Papers I’m reading, have finished, or want to return to.</p>
            </div>
            <div className="flex gap-2 flex-wrap">
              {(['All','Reading','Completed','To Read'] as const).map((f) => (
                <button key={f} onClick={() => setFilter(f)} className={cn('px-3 py-2 rounded-full text-xs font-bold border transition-all', filter === f ? 'text-white accent-gradient border-transparent' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50')}>{f}</button>
              ))}
              <button onClick={handleAddClick} className="w-9 h-9 rounded-full dynamic-chip flex items-center justify-center" title="Add paper">{isAdding ? <X size={16}/> : <Plus size={16}/>}</button>
            </div>
          </div>

          <AnimatePresence>
            {isAdding && (
              <motion.form initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} onSubmit={handleAddPaper} className="bg-slate-50 border border-slate-200 rounded-2xl p-6 mb-7 grid md:grid-cols-2 gap-4 overflow-hidden">
                <input required placeholder="Title" value={newPaper.title} onChange={(e)=>setNewPaper({...newPaper,title:e.target.value})} className="border border-slate-300 rounded-lg p-2.5 bg-white" />
                <input placeholder="Authors" value={newPaper.authors} onChange={(e)=>setNewPaper({...newPaper,authors:e.target.value})} className="border border-slate-300 rounded-lg p-2.5 bg-white" />
                <input placeholder="Journal" value={newPaper.journal} onChange={(e)=>setNewPaper({...newPaper,journal:e.target.value})} className="border border-slate-300 rounded-lg p-2.5 bg-white" />
                <input placeholder="Year" value={newPaper.year} onChange={(e)=>setNewPaper({...newPaper,year:e.target.value})} className="border border-slate-300 rounded-lg p-2.5 bg-white" />
                <select value={newPaper.status} onChange={(e)=>setNewPaper({...newPaper,status:e.target.value as any})} className="border border-slate-300 rounded-lg p-2.5 bg-white">
                  <option>To Read</option><option>Reading</option><option>Completed</option>
                </select>
                <input placeholder="Notes" value={newPaper.notes} onChange={(e)=>setNewPaper({...newPaper,notes:e.target.value})} className="border border-slate-300 rounded-lg p-2.5 bg-white" />
                <div className="md:col-span-2 flex justify-end"><button type="submit" className="px-5 py-2.5 rounded-full text-white text-sm font-bold accent-gradient">Add paper</button></div>
              </motion.form>
            )}
          </AnimatePresence>

          {loading ? (
            <div className="text-center py-14 text-slate-400">Loading papers…</div>
          ) : filteredPapers.length === 0 ? (
            <div className="text-center py-14 border border-dashed border-slate-300 rounded-2xl text-slate-400">No papers in this view yet.</div>
          ) : (
            <div className="space-y-3">
              {filteredPapers.map((paper) => (
                <div key={paper.id} className="dynamic-card bg-slate-50 border border-slate-200 rounded-2xl p-5 flex gap-4 justify-between">
                  <div>
                    <div className="text-[10px] font-extrabold uppercase tracking-[.12em] accent-text">{paper.status} · {paper.year}</div>
                    <h3 className="font-bold mt-2">{paper.title}</h3>
                    <p className="text-sm text-slate-500 mt-1">{paper.authors}</p>
                    {paper.notes && <p className="text-sm text-slate-600 mt-3">{paper.notes}</p>}
                  </div>
                  <ExternalLink size={18} className="text-slate-400 shrink-0" />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
};
