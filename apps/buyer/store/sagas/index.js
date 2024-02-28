import { all, takeEvery, takeLatest } from "redux-saga/effects";
import * as actionLabels from "../actionLabels";

// Auth actions based imports
import {
  loginSaga,
  logoutSaga,
} from "./auth";


// Auth actions based saga
export function* watchAuthentication() {
  yield all([
    takeLatest(actionLabels.LOGIN_SAGA, loginSaga),
    takeLatest(actionLabels.LOGOUT_SAGA, logoutSaga),
  ]);
}