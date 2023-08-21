/* eslint-disable @nx/enforce-module-boundaries */
import Layout from "apps/buyer/components/layout/layout"
import {contacts} from "./constants"
import Image from "next/image";

const Chat = () => {
  return (
    <Layout>

    <div className="m-10 bg-light rounded-4">
        <div className="row m-5 mt-5 pt-5 pb-5">
            <div className="col-lg-4  " >
                {
                    contacts.map((contact) => (
                        // <p key={contact.id}>{contact.name}</p>
                        <Contact key={contact.id} name={contact.name} image_url={contact.image_url} last_message={contact.last_message} date={contact.date}/>
                    ))
                }
            </div>
            <div className="col-lg-8 bg-white rounded-4" >
                Chats
            </div>
        </div>

    </div>
    </Layout>
  )
}

export default Chat;

interface ChatProps {
    name: string;
    image_url: string;
    last_message: string;
    date: string;
}

const Contact = ({name, image_url, last_message, date}: ChatProps) => {
  return (
    <div className="m-2 p-2 d-flex gap-2 bg-white rounded-4">
        <div className="d-flex justify-content-start align-items-center m-2"><Image src={image_url} alt="dp" width={40} height={40} className=" rounded-circle"/></div>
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