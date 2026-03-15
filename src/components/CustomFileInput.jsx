import { useState, useRef } from 'react';
import { Upload } from 'lucide-react';

const CustomFileInput = ({ 
  value, 
  onChange, 
  accept, 
  placeholder = "Aucun fichier sélectionné", 
  disabled = false,
  className = "",
  style = {}
}) => {
  const [fileName, setFileName] = useState('');
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFileName(file.name);
      onChange(e);
    } else {
      setFileName('');
    }
  };

  const handleClick = () => {
    if (!disabled) {
      fileInputRef.current?.click();
    }
  };

  const displayText = fileName || placeholder;

  return (
    <div 
      className={`custom-file-input ${className}`}
      style={{
        width: '100%',
        padding: '10px 14px',
        border: '2px solid #e2e8f0',
        borderRadius: '8px',
        background: '#ffffff',
        color: '#1a202c',
        fontSize: '14px',
        transition: 'all 0.2s ease',
        outline: 'none',
        cursor: disabled ? 'not-allowed' : 'pointer',
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        ...style
      }}
      onClick={handleClick}
    >
      <Upload size={16} style={{ flexShrink: 0 }} />
      <span style={{ 
        flex: 1, 
        overflow: 'hidden', 
        textOverflow: 'ellipsis', 
        whiteSpace: 'nowrap' 
      }}>
        {displayText}
      </span>
      <input
        ref={fileInputRef}
        type="file"
        accept={accept}
        onChange={handleFileChange}
        disabled={disabled}
        style={{
          position: 'absolute',
          left: '-9999px',
          top: '-9999px',
          opacity: 0,
          pointerEvents: 'none'
        }}
      />
    </div>
  );
};

export default CustomFileInput;
