import React from "react";
import { BsXLg } from "react-icons/bs";
import { FaPuzzlePiece } from "react-icons/fa";
import { useDictionaryGrammarCard } from "../../hooks/vocabulary/useDictionaryGrammarCard";

function DictionaryGrammarCard({ text, onClose, grammarData: propGrammarData }) {
    const { grammarData, loading, error } = useDictionaryGrammarCard(text, propGrammarData);

    return (
        <div className="dictionary-wrapper ElementCardOverlay" style={{ zIndex: 2147483648 }}>
            <div className="ElementCardContainer" style={{ maxWidth: '700px', flexDirection: 'column', padding: '32px', maxHeight: '90vh', background: '#07121f' }}>

                <button className="EC-CloseBtnTop" onClick={onClose} title="Close">
                    <BsXLg size={18} />
                </button>

                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px', flexShrink: 0 }}>
                    <div style={{ background: 'rgba(0, 195, 255, 0.1)', border: '1px solid rgba(0, 195, 255, 0.3)', padding: '14px', borderRadius: '16px', color: '#00c3ff' }}>
                        <FaPuzzlePiece size={24} />
                    </div>
                    <div>
                        <h2 className="EC-Title" style={{ textAlign: 'left', fontSize: '28.8px', margin: 0 }}>Grammar Analysis</h2>
                        <p style={{ color: '#a0a0a0', fontSize: '12.8px', margin: 0, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '1px' }}>
                            Structural Breakdown
                        </p>
                    </div>
                </div>

                <div className="EC-ScrollBox" style={{ flexGrow: 1, paddingRight: '12px' }}>

                    {loading && (
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '200px' }}>
                            <div className="EC-Spinner" style={{ width: '40px', height: '40px', borderWidth: '3px', marginBottom: '16px', borderTopColor: 'transparent', borderStyle: 'solid', borderColor: '#00c3ff', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
                            <p style={{ color: '#a0a0a0', fontSize: '15.2px', fontStyle: 'italic' }}>Analyzing sentence structure...</p>
                        </div>
                    )}

                    {error && (
                        <div style={{ background: 'rgba(255, 77, 77, 0.1)', border: '1px solid rgba(255, 77, 77, 0.3)', color: '#ff4d4d', padding: '16px', borderRadius: '12px', textAlign: 'center', fontWeight: 'bold' }}>
                            {error}
                        </div>
                    )}

                    {grammarData && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>

                            <section style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                <h4 className="EC-SectionTitle" style={{ opacity: 0.7 }}>Original Sentence</h4>
                                <div style={{
                                    background: 'linear-gradient(90deg, rgba(0, 195, 255, 0.1) 0%, rgba(0, 195, 255, 0.02) 100%)',
                                    border: '1px solid rgba(0, 195, 255, 0.2)',
                                    borderLeft: '4px solid #00c3ff',
                                    borderRadius: '12px',
                                    padding: '20px',
                                    position: 'relative',
                                    overflow: 'hidden'
                                }}>
                                    <span style={{ 
                                        position: 'relative',
                                        zIndex: 1,
                                        fontStyle: 'italic', 
                                        fontSize: '20px', 
                                        color: '#ffffff', 
                                        fontWeight: '600',
                                        letterSpacing: '0.5px',
                                        lineHeight: '1.4'
                                    }}>
                                        "{grammarData.original || text}"
                                    </span>
                                </div>
                            </section>

                            {grammarData.general_explanation && (
                                <section style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                    <h4 className="EC-SectionTitle" style={{ opacity: 0.7 }}>General Explanation</h4>
                                    <p style={{
                                        margin: 0,
                                        color: '#cbd5e1',
                                        fontSize: '15.5px',
                                        lineHeight: '1.6',
                                        fontWeight: '300',
                                        letterSpacing: '0.3px',
                                        borderLeft: '2px solid rgba(255,255,255,0.1)',
                                        paddingLeft: '16px'
                                    }}>
                                        {grammarData.general_explanation}
                                    </p>
                                </section>
                            )}

                            {grammarData.deep_meaning && (
                                <section style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                    <h4 className="EC-SectionTitle" style={{ opacity: 0.7 }}>Deep Meaning</h4>
                                    <p style={{
                                        margin: 0,
                                        color: '#cbd5e1',
                                        fontSize: '15.5px',
                                        lineHeight: '1.6',
                                        fontWeight: '300',
                                        letterSpacing: '0.3px',
                                        borderLeft: '2px solid rgba(255,255,255,0.1)',
                                        paddingLeft: '16px'
                                    }}>
                                        {grammarData.deep_meaning}
                                    </p>
                                </section>
                            )}

                            {(grammarData.breakdown || []).length > 0 && (
                                <section>
                                    <h4 className="EC-SectionTitle">Step-by-step Breakdown</h4>
                                    <div className="EC-ExampleList">
                                        {(grammarData.breakdown || []).map((item, i) => (
                                            <div key={i} className="EC-ExampleItem" style={{ display: 'flex', flexDirection: 'column', gap: '10px', padding: '20px', background: 'linear-gradient(to bottom right, #0e0c1d, #071320)', borderRadius: '12px', border: '1px solid rgba(0, 195, 255, 0.1)' }}>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                    <span style={{ fontWeight: '900', color: '#fff', fontSize: '17.6px' }}>
                                                        "{item.segment}"
                                                    </span>
                                                    <span className="EC-Tag" style={{ fontSize: '10.4px', padding: '4px 12px', background: 'rgba(0, 195, 255, 0.1)', color: '#00c3ff', border: '1px solid rgba(0, 195, 255, 0.3)', borderRadius: '8px', fontWeight: 'bold', textTransform: 'uppercase' }}>
                                                        {item.role}
                                                    </span>
                                                </div>
                                                <p style={{ margin: 0, fontSize: '15.2px', color: '#a0a0a0', fontStyle: 'normal', lineHeight: '1.5' }}>
                                                    {item.explanation}
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                </section>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default DictionaryGrammarCard;
