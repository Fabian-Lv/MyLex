import React from "react";
import { BsFillSendCheckFill } from "react-icons/bs";
import { useDictionaryAddWord } from "../../hooks/vocabulary/useDictionaryAddWord";

function DictionaryAddWordToList({ data, ExtraFunction, CurrentListId = "" }) {
  const {
    availableLists,
    ListsToPost,
    loading,
    saving,
    handleCheckboxChange,
    postData,
    statusMessage
  } = useDictionaryAddWord(data, CurrentListId, ExtraFunction);

  return (
    <div className="AW-Container" style={{ display: 'flex', flexDirection: 'column', height: '100%', width: '100%' }}>
      <h4 className="AW-Title" style={{ fontSize: '24px', fontWeight: 900, color: '#fff', margin: '0 0 20px 0', textShadow: '0 0 10px rgba(0, 195, 255, 0.5)' }}>
        Save to <span style={{ color: '#00c3ff' }}>Lists</span>
      </h4>

      {statusMessage && (
        <div style={{
          padding: '12px',
          marginBottom: '16px',
          borderRadius: '8px',
          textAlign: 'center',
          fontWeight: 'bold',
          fontSize: '14px',
          background: statusMessage.type === 'success' ? 'rgba(0, 195, 255, 0.1)' : 'rgba(255, 77, 77, 0.1)',
          color: statusMessage.type === 'success' ? '#00c3ff' : '#ff4d4d',
          border: 'none'
        }}>
          {statusMessage.text}
        </div>
      )}

      <div className="AW-ListScrollArea" style={{ flexGrow: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '12px', paddingRight: '10px', marginBottom: '20px' }}>
        {loading ? (
          <p style={{ color: '#aaa', textAlign: 'center', fontSize: '12.8px', padding: '10px' }}>Loading lists...</p>
        ) : availableLists.length > 0 ? (
          availableLists.map((list) => {
            const isSelected = ListsToPost.includes(list.id);
            return (
              <label key={list.id} className={`AW-ListOption ${isSelected ? 'selected' : ''}`} style={{
                  display: 'flex', alignItems: 'center', gap: '12px', padding: '16px', background: isSelected ? 'rgba(0, 195, 255, 0.1)' : '#07121f', border: `1px solid ${isSelected ? '#00c3ff' : 'rgba(255, 255, 255, 0.1)'}`, borderRadius: '12px', cursor: 'pointer', transition: 'all 0.2s', color: isSelected ? '#fff' : '#a0a0a0', fontWeight: isSelected ? 'bold' : 'normal'
              }}>
                <input
                  type="checkbox"
                  checked={isSelected}
                  onChange={() => handleCheckboxChange(list.id)}
                  style={{ accentColor: '#00c3ff', width: '18px', height: '18px', cursor: 'pointer' }}
                />
                <span style={{ fontSize: '16px' }}>{list.name || list.title}</span>
              </label>
            );
          })
        ) : (
          <p style={{ color: '#aaa', textAlign: 'center', fontSize: '12.8px', padding: '10px', fontStyle: 'italic' }}>
            No other lists found. Create one in the dashboard!
          </p>
        )}
      </div>

      <button
        className="AW-BtnSubmit"
        onClick={postData}
        disabled={ListsToPost.length === 0 || saving}
        title="Confirm selection"
        style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', padding: '16px', background: (ListsToPost.length === 0 || saving) ? 'rgba(0, 195, 255, 0.2)' : '#00c3ff', color: (ListsToPost.length === 0 || saving) ? 'rgba(255,255,255,0.5)' : '#000', border: 'none', borderRadius: '12px', fontSize: '16px', fontWeight: 'bold', cursor: (ListsToPost.length === 0 || saving) ? 'not-allowed' : 'pointer', transition: 'all 0.3s'
        }}
      >
        {saving ? <div style={{ width: '14px', height: '14px', border: '2px solid #000', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div> : <BsFillSendCheckFill size={18} />}
        <span>{saving ? "Saving..." : "Add Words"}</span>
      </button>
    </div>
  );
}

export default DictionaryAddWordToList;
