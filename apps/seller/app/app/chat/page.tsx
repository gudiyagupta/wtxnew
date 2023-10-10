"use client"
/* eslint-disable @nx/enforce-module-boundaries */
import AdminLayout from "apps/seller/components/admin-layout/admin-layout";
import { useEffect, useState } from "react";
import { contacts, userChats } from "./constants";
import "./page.css";

const Chat = () => {
    const [userId, setUserId] = useState<number>()
    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => {
        setIsMounted(true);
    }, []);
    
    if (!isMounted) {
        return null;
    }


    return (
        <AdminLayout>
            <div className="m-10 bg-light rounded-4" style={{ height: "75vh" }}>
                <div className="row m-5 mt-5 pt-5 pb-5" style={{ height: "100%" }}>
                    <div className="chat col-lg-4" style={{ height: "100%", overflowY: "auto" }} id="scroll-style">
                        {
                            contacts.map((contact) => (
                                <div key={contact.id} style={{ cursor: "pointer" }} onClick={() => setUserId(contact.userId)}>
                                    <Contact name={contact.name} image_url={contact.image_url} last_message={contact.last_message} date={contact.date} />
                                </div>
                            ))
                        }
                    </div>
                    <div className="message col-lg-8 bg-white rounded-4" style={{ height: "100%" }} >
                        <div className="w-100 d-flex flex-column-reverse p-2" style={{ height: "90%", overflowY: "auto" }} id="scroll-style">
                            {!userId && <p>Welcome to Chat</p>}
                            {userId &&
                                userChats[userChats.findIndex((user) => userId === user.userId)]
                                    .messages
                                    .map((message, index) => {
                                        return message.type === "sent" ? (
                                            <SenderMessage key={index} content={message.content} timestamp={message.timestamp} />
                                        ) : (
                                            <ReceiverMessage key={index} content={message.content} timestamp={message.timestamp} />
                                        );
                                    })
                                    .reverse()
                            }

                        </div>
                        <form className="form d-flex align-items-end justify-content-center ">
                            <div className="form-group mx-sm-3 mt-2 col-10">
                                <input type="text" className="form-control" id="inputtext" placeholder="" />
                            </div>
                            <button type="submit" className="btn btn-primary mt-2 me-1 col-1"><i className="bi bi-send"></i></button>
                            <div className="btn-group dropup-center">
                                <button type="button" className="btn btn-secondary rounded" data-bs-toggle="dropdown" aria-haspopup="true" aria-expanded="false">
                                    <i className="bi bi-paperclip"></i>
                                </button>
                                <div className="dropdown-menu">
                                    <div className="file-input">
                                        <input type="file" name="file-input" id="file-input" className="file-input__input" />
                                        <label className="file-input__label" htmlFor="file-input">
                                            <i className="bi bi-image primary"></i>
                                            <span className="ms-1">Image</span></label>
                                    </div>

                                    <div className="file-input">
                                        <input type="file" name="file-input" id="file-input" className="file-input__input" />
                                        <label className="file-input__label" htmlFor="file-input">
                                            <i className="bi bi-play-btn primary"></i>
                                            <span className="ms-1">Video</span></label>
                                    </div>

                                    <div className="file-input">
                                        <input type="file" name="file-input" id="file-input" className="file-input__input" />
                                        <label className="file-input__label" htmlFor="file-input">
                                            <i className="bi bi-file-earmark primary"></i>
                                            <span className="ms-1">Document</span></label>
                                    </div>

                                </div>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </AdminLayout>
    )
}

export default Chat;

interface ContactProps {
    name: string;
    image_url: string;
    last_message: string;
    date: string;
}

const Contact = ({ name, image_url, last_message, date }: ContactProps) => {
    return (
        <div className="m-2 p-2 d-flex gap-2 bg-white rounded-4">
            <div className="d-flex justify-content-start align-items-center m-2">
                {/* <Image src={image_url} alt="dp" width={40} height={40} className=" rounded-circle" /> */}
                <img src={image_url} width={40} height={40} className=" rounded-circle" alt="image" />
            </div>
            <div className="w-100">
                <div className="d-flex flex-row justify-content-between align-items-center w-100 ">
                    <p>{name}</p>
                    <p>{date}</p>
                </div>
                <p>{last_message}</p>
            </div>
        </div>
    )
}

interface MessageProps {
    content: string;
    timestamp: string
}

const SenderMessage = (message: MessageProps) => {
    return (
        <div className="sendermessage">
            <p>{message.content}</p>
            <span>
                {message.timestamp}
            </span>
        </div>
    )
}


const ReceiverMessage = (message: MessageProps) => {
    return (
        <div className="receivermessage">
            <p>{message.content}</p>
            <span>
                {message.timestamp}
            </span>
        </div>
    )
}