import React, { useEffect } from 'react';
// import { useNavigate } from 'react-router-dom';

const InactivityHandler = ({ children }) => {
//   const navigate = useNavigate();
  let timer;

  const resetTimer = () => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(logout,20000); // 15 minutes
  };

  const logout = () => {
    localStorage.clear();
    // navigate('/login');
  };

  const setUpEvents = () => {
    window.onload = resetTimer;
    window.onmousemove = resetTimer;
    window.onmousedown = resetTimer;
    window.ontouchstart = resetTimer;
    window.onclick = resetTimer;
    window.onkeypress = resetTimer;
    window.addEventListener('scroll', resetTimer, true);
  };

  useEffect(() => {
    setUpEvents();
    return () => {
      window.onload = null;
      window.onmousemove = null;
      window.onmousedown = null;
      window.ontouchstart = null;
      window.onclick = null;
      window.onkeypress = null;
      window.removeEventListener('scroll', resetTimer, true);
      clearTimeout(timer);
    };
  }, []);

  return children;
};

export default InactivityHandler;
