
import { useState } from 'react';
import { useParams } from 'react-router-dom';
import Swal from 'sweetalert2';
const NotificationUser = ({ socket, size }) => {
    const { id } = useParams();

    const [title, setTitle] = useState('');
    const [message, setMessage] = useState('');


    // const handleSendNotification = (event) => {
    //     event.preventDefault();
    //     const UserOne = id ? [id] : [];
    //     socket.emit('sendNotification', { userIds: UserOne, title, body: message });
    //      setTitle('');
    //     setMessage('');
    // };
    const handleSendNotification = (event) => {
        event.preventDefault();
        const UserOne = id ? [id] : [];
        socket.emit('sendNotification', { userIds: UserOne, title, body: message });
        Swal.fire({
            title: 'Notification Sent!',
            text: 'Your notification has been successfully sent.',
            icon: 'success',
            confirmButtonText: 'OK'
        }).then((result) => {
            if (result.isConfirmed) {
                setTitle('');
                setMessage('');
            }
        });
    };

    const handleSendNotificationAll = (event) => {
        event.preventDefault();
        // const UserOne = id ? [id] : [];
        socket.emit('sendNotificationToAll', {  title, body: message });
        Swal.fire({
            title: 'Notification Sent!',
            text: 'Your notification has been successfully sent.',
            icon: 'success',
            confirmButtonText: 'OK'
        }).then((result) => {
            if (result.isConfirmed) {
                setTitle('');
                setMessage('');
            }
        });
    };

    return (
        <div className="main_content">
            <div className="container-fluid">
                <div className="page-header">
                    <div className="page-block">
                        <div className="row align-items-center">
                            <div className="col-md-12">
                                <div className="page-header-title">
                                    <h2 className="mb-0">Send Notification</h2>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <section>
                    <div className='row'>
                        <div className='col-lg-6 col-md-6 col-sm-12 mb-4'>
                            <div className="">
                                <label className="form-label">Title</label>

                                <input type="text" className="form-control" value={title} onChange={(e) => setTitle(e.target.value)} />
                            </div>
                        </div>
                        <div className='col-lg-12 col-md-12 col-sm-12 mb-4'>
                            <div className="">
                                <label className="form-label">Message</label>

                                <textarea cols="5" className="form-control" value={message} onChange={(e) => setMessage(e.target.value)} />
                            </div>
                        </div>
                    </div>
                    <div className='mt-4'>

                        <button type="button" style={{marginRight:"4px"}} className="btn btn-primary" onClick={handleSendNotification}>Send</button>
                        <button type="button" className="btn btn-danger" onClick={handleSendNotificationAll}>Send All</button>
                    </div>
                </section>
            </div>
        </div>
    );
};

export default NotificationUser;
