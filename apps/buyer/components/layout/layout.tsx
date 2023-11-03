"use client";

import { Amplify } from "aws-amplify";
import store from "libs/helper/src/lib/store";
import { Provider } from "react-redux";
import awsExports from "src/aws-exports";
import Footer from "../footer/footer";
import Header from "../header/header";
import Menu from "../menu/menu";

import "@aws-amplify/ui-react/styles.css";

awsExports.oauth.domain = "auth.worldtradex.com";
awsExports.oauth.redirectSignIn = "https://buy.worldtradex.com/";
awsExports.oauth.redirectSignOut = "https://buy.worldtradex.com/";
Amplify.configure(awsExports);

export interface LayoutProps {
  children?: React.ReactNode;
}

export function Layout(props: LayoutProps) {
  return (
    <Provider store={store}>
      <Header />
      <Menu />
      <main>
        {props.children}
      </main>
      <Footer />
    </Provider>
  );
}

export default Layout;