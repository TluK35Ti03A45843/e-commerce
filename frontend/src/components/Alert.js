import React from 'react';
import '../styles/Alert.css';

const Alert = ({ type, message, onClose }) => {
  React.useEffect(() => {
    const timer = setTimeout(onClose, 4000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className={`alert alert-${type}`}>
      <div className="alert-content">
        <p>{message}</p>
        <button onClick={onClose} className="alert-close">×</button>
      </div>
    </div>
  );
};

export default Alert;
