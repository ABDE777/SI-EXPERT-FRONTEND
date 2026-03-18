import { useState, useRef } from 'react';
import { Upload } from 'lucide-react';
import { useSelector } from 'react-redux';
import { selectTheme } from '../store/slices/themeSlice';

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
  const theme = useSelector(selectTheme);
  const isDarkTheme = theme === 'dark';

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

  // Only apply structural styles, let CSS handle theming
  const containerStyles = {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    cursor: disabled ? 'not-allowed' : 'pointer',
    ...style
  };

  const textStyles = {
    flex: 1, 
    overflow: 'hidden', 
    textOverflow: 'ellipsis', 
    whiteSpace: 'nowrap' 
  };

  const iconColor = theme === 'dark' ? '#f7fafc' : '#1a202c';

  return (
    <div 
      className={`custom-file-input ${className}`}
      style={containerStyles}
      onClick={handleClick}
    >
      <Upload size={16} style={{ flexShrink: 0, color: iconColor }} />
      <span style={textStyles}>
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
