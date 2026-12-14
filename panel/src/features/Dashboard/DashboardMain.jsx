import React, { useEffect, useState } from 'react'
import { RxHamburgerMenu } from 'react-icons/rx'
import { IoMdClose } from 'react-icons/io'
import Sidebar from '../sidebar/Sidebar'
import Header from '../header/Header'
import socket from '../../app/socket'
import ContactAdmin from '../../components/ContactAdmin'
import { useLocation } from 'react-router-dom'


const DashboardMain = ({ children, permissions,navi }) => {
  const [isToggled, setIsToggled] = useState(true)
  const location = useLocation();
  const [permissionsState, setPermissionsState] = useState(null);
  const toggleClass = () => {
    setIsToggled(!isToggled)
  }

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!isToggled) {
        const sidebar = document.querySelector('.sidebar_div_coll');
        const toggleButton = document.querySelector('.menu_toggle_btn');

        if (sidebar && !sidebar.contains(event.target) && toggleButton && !toggleButton.contains(event.target)) {
          setIsToggled(true);
        }
      }
    };

    document.addEventListener('click', handleClickOutside);

    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, [isToggled]);

  useEffect(() => {
    setIsToggled(true);
  }, [location.pathname]);

  useEffect(() => {

    setTimeout(() => {
      setPermissionsState(permissions);
    }, 1000);
  }, []);
  if (permissionsState === null) {
    return <div></div>;
  }
  return (
    <div className='main_section'>
      <section className='main__section'>
        {location.pathname !== '/' && <div className={isToggled ? 'sidebar_div' : 'sidebar_div_coll'}>
          <Sidebar socket={socket} permissions={permissions} />
        </div>}
        <div className={isToggled ? 'SideContent_div' : 'SideContent_div_coll'}>
          {location.pathname !== '/' && <button className='menu_toggle_btn' onClick={toggleClass}>
            <RxHamburgerMenu className='icon' />
          </button>}
          {location.pathname !== '/' && <button className='menu_close_btn' onClick={toggleClass}>
            <IoMdClose className='icon' />
          </button>}
          {location.pathname !== '/' && <Header />}
          {children}
        </div>
      </section>

    </div>
  )
}

export default DashboardMain
