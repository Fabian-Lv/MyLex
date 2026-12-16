import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useWriting } from '../../hooks/writing/useWriting';
import { MdAdd, MdDelete, MdEditDocument } from 'react-icons/md';
import { GrPrevious } from 'react-icons/gr';
import { motion, AnimatePresence } from 'framer-motion';

export default function WritingMenu() {
    const navigate = useNavigate();
    const { documents, fetchDocuments, deleteDocument, loading } = useWriting();
    const [isDeleting, setIsDeleting] = useState(null);

    useEffect(() => {
        fetchDocuments();
    }, [fetchDocuments]);

    const handleCreateNew = () => {
        navigate('/app/writing/new');
    };

    const handleDelete = async (e, id) => {
        e.stopPropagation();
        setIsDeleting(id);
        await deleteDocument(id);
        setIsDeleting(null);
    };

    return (
        <div className="min-h-screen bg-[#071320] text-white font-sans relative overflow-hidden pb-12">
            {/* Background Decor */}
            <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-[#00c3ff]/5 blur-[120px] rounded-full pointer-events-none"></div>
            <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-[#00c3ff]/5 blur-[120px] rounded-full pointer-events-none"></div>

            {/* Header */}
            <header className="relative z-10 flex flex-col md:flex-row items-center justify-between px-4 md:px-12 pt-4 md:pt-8 pb-4 border-b border-[#00c3ff]/20 backdrop-blur-md sticky top-0 bg-[#071320]/80 gap-3">
                <div className="flex w-full md:w-auto justify-between items-center">
                    <button
                        onClick={() => navigate('/app/dashboard')}
                        className="group flex items-center text-[#a0a0a0] hover:text-[#00c3ff] transition-colors font-bold uppercase tracking-widest text-[10px] md:text-xs"
                    >
                        <GrPrevious className="mr-2 group-hover:-translate-x-1 transition-transform" />
                        Dashboard
                    </button>
                </div>

                <h1 className="text-xl md:text-2xl font-extrabold drop-shadow-[0_0_10px_rgba(0,195,255,0.5)] flex items-center gap-2">
                    Writing <span className="text-[#00c3ff]">Studio</span>
                </h1>
                <div className="w-24 hidden md:block" />
            </header>

            <div className="w-full max-w-5xl mx-auto px-4 md:px-12 py-8 md:py-12 relative z-10">
                {/* Banner to Adaptive Translation */}
                <div className="mb-8 p-6 bg-gradient-to-r from-blue-900/40 via-indigo-950/50 to-[#071320] border border-[#00c3ff]/40 rounded-3xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xl backdrop-blur-xl">
                    <div>
                        <div className="inline-block px-2.5 py-0.5 rounded-full bg-[#00c3ff]/20 text-[#00c3ff] text-[10px] font-black uppercase tracking-wider mb-2">
                            New 40/30/30 Algorithm
                        </div>
                        <h3 className="text-lg md:text-xl font-black text-white">Smart Translation Challenge</h3>
                        <p className="text-xs text-gray-300 max-w-xl mt-1">
                            Generate personalized translation exercises using your forgotten words, new vocabulary, and targeting your recurring mistakes with AI.
                        </p>
                    </div>
                    <button
                        onClick={() => navigate('/app/writing/adaptive')}
                        className="px-5 py-2.5 bg-gradient-to-r from-[#00c3ff] to-blue-600 hover:from-[#00c3ff]/80 font-bold text-xs rounded-xl shadow-lg shadow-blue-500/20 text-white transition-all whitespace-nowrap"
                    >
                        Practice Translation →
                    </button>
                </div>

                <div className="flex justify-between items-center mb-8">
                    <h2 className="text-xl font-bold text-white">My Documents</h2>
                    <button
                        onClick={handleCreateNew}
                        className="flex items-center gap-2 px-5 py-2.5 bg-[#00c3ff]/10 border border-[#00c3ff]/50 text-[#00c3ff] hover:bg-[#00c3ff]/20 rounded-xl font-bold transition-all hover:scale-105 shadow-[0_0_15px_rgba(0,195,255,0.2)]"
                    >
                        <MdAdd size={20} /> New Document
                    </button>
                </div>

                {loading && documents.length === 0 ? (
                    <div className="flex justify-center items-center py-20">
                        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#00c3ff]"></div>
                    </div>
                ) : documents.length === 0 ? (
                    <motion.div 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex flex-col items-center justify-center py-20 bg-[#0e0c1d]/60 border border-[#00c3ff]/20 rounded-3xl"
                    >
                        <MdEditDocument className="text-[#00c3ff]/50 text-6xl mb-4" />
                        <p className="text-[#a0a0a0] text-lg font-medium mb-6">You don't have any documents yet.</p>
                        <button
                            onClick={handleCreateNew}
                            className="px-6 py-3 bg-[#00c3ff] text-white rounded-xl font-bold hover:bg-[#00c3ff]/80 transition-colors shadow-[0_0_15px_rgba(0,195,255,0.4)]"
                        >
                            Start Writing
                        </button>
                    </motion.div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        <AnimatePresence>
                            {documents.map((doc, index) => (
                                <motion.div
                                    key={doc.id}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.9 }}
                                    transition={{ delay: index * 0.05 }}
                                    onClick={() => navigate(`/app/writing/${doc.id}`)}
                                    className="bg-[#0e0c1d]/80 border border-[#00c3ff]/20 hover:border-[#00c3ff]/50 rounded-2xl p-5 cursor-pointer group transition-all hover:shadow-[0_10px_30px_rgba(0,195,255,0.15)] hover:-translate-y-1 flex flex-col h-48"
                                >
                                    <div className="flex justify-between items-start mb-3">
                                        <h3 className="font-bold text-lg text-white group-hover:text-[#00c3ff] transition-colors line-clamp-1">
                                            {doc.title || "Untitled Document"}
                                        </h3>
                                        <button
                                            onClick={(e) => handleDelete(e, doc.id)}
                                            disabled={isDeleting === doc.id}
                                            className="text-[#a0a0a0] hover:text-red-500 p-1.5 rounded-lg hover:bg-red-500/10 transition-colors"
                                        >
                                            {isDeleting === doc.id ? (
                                                <div className="w-4 h-4 border-2 border-red-500 border-t-transparent rounded-full animate-spin"></div>
                                            ) : (
                                                <MdDelete size={18} />
                                            )}
                                        </button>
                                    </div>
                                    <p className="text-xs text-[#a0a0a0] mb-4">
                                        Last edited: {new Date(doc.updated_at || doc.created_at).toLocaleDateString()}
                                    </p>
                                    <div className="flex-1 overflow-hidden">
                                        <p className="text-sm text-[#808080] line-clamp-3 leading-relaxed">
                                            {doc.content ? doc.content.replace(/[#*`_]/g, '') : "Empty document..."}
                                        </p>
                                    </div>
                                    <div className="mt-3 flex gap-2">
                                        <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-1 bg-[#00c3ff]/10 text-[#00c3ff] rounded-md border border-[#00c3ff]/20">
                                            {doc.target_language.toUpperCase()}
                                        </span>
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </div>
                )}
            </div>
        </div>
    );
}
