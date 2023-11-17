import { Metadata } from "next";
import SingUpControl from "./sign-up-control"
import { PAGE_TITLE } from "@wtx/helper";

export const metadata: Metadata = {
  title: `Sign Up - ${PAGE_TITLE}`,
  description: '',
};

const page = () => {
  return (
    <SingUpControl />
  )
}

export default page