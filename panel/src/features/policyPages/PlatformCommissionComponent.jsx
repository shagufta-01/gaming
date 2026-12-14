import React, { useEffect, useState } from 'react'
import { CKEditor } from '@ckeditor/ckeditor5-react';
import ClassicEditor from '@ckeditor/ckeditor5-build-classic';
import Swal from 'sweetalert2';


const PlatformCommissionComponent = ({ socket, size }) => {
    const [title, setTitle] = useState("Platform Commission");

    const [content, setContent] = useState("Platform Commission");
    const adminId = localStorage.getItem("userId")


    const handleEditorChange = (event, editor) => {
        const data = editor.getData();
        setContent(data);
    };


    // Fetch data from socket when component mounts
    useEffect(() => {
        socket.emit("updatePageSetting", { adminId });

        socket.on("setupdatePageSetting", (res) => {
            if (res?.status) {
                setTitle(res.data.platformPageTitle ?? "");
                setContent(res.data.platformPageDesc ?? "");
            } else {
                // Handle error
                console.error("Error fetching page settings:", res.msg);
            }
        });

        return () => {
            socket.off("setupdatePageSetting");
        };
    }, [socket, adminId]);


    const contentUpdate = () => {
        socket.emit("updatePageSetting", { adminId, platformPageTitle: title, platformPageDesc: content })
        socket.on("setupdatePageSetting", (res) => {
            if (res?.status) {
                Swal.fire({
                    title: res?.msg,
                    icon: "success"
                });
            } else {
                Swal.fire({
                    title: res?.msg,
                    icon: "error"
                });
            }

        });
        return () => {
            socket.off("setupdatePageSetting");
        };
    }


    return (
        <>
            <div className="main_content">
                <div className="container-fluid">
                    <div className="page-header">
                        <div className="page-block">
                            <div className="row align-items-center">
                                <div className="col-md-12">
                                    <div className="page-header-title">
                                        <h2 className="mb-0">Platform Commission Page</h2>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <section>
                        <div className=''>
                            <div className='form-group mb-4'>
                                <label className='mb-1'>Enter Page Title</label>
                                <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} className='form-control' />
                            </div>

                            <div className='form-group'>
                                <label className='mb-1'>Enter Page Content</label>

                                <CKEditor
                                    editor={ClassicEditor}
                                    data={content}
                                    onChange={handleEditorChange}

                                />
                            </div>
                            <button className='overview_all_btn mt-3' onClick={contentUpdate}>Submit</button>
                        </div>
                    </section>
                </div>
            </div>
        </>
    )
}

export default PlatformCommissionComponent
