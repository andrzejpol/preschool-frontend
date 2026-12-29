import {Route, Routes} from "react-router-dom";
import DashboardLayout from "./components/DashboardLayout";
import Dashboard from "./components/Dashboard";
import ProtectedRoute from "./components/ProtectedRoute";
import HomePage from "./components/HomePage";
import Login from "./components/Login";
import Register from "./components/Register";
import NotFoundPage from "./components/NotFoundPage";
import TeachersPage from "./components/TeachersPage";
import StudentsPage from "./components/StudentsPage";
import ParentsPage from "./components/ParentsPage";
import ChildrenPage from "./components/ChildrenPage";
import ChildCardPage from "./components/ChildCardPage";
import EventsPage from "./components/EventsPage";
import UsersPage from "./components/UsersPage";
import AttendancePage from "./components/AttendancePage";
import StudentDetailPage from "./components/StudentDetailPage";
import Logout from "./components/Logout";
import {lazy} from "react";
import Notifications from "./components/Notifications";
import GlobalLoader from "./components/GlobalLoader";
import RoleBasedRoute from "./components/RoleBasedRoute";
import NotAuthorizedPage from "./components/NonAuthorizedPage";
import RemoteBoundary from "./components/RemoteBoundary";
import {subscribeToConversations} from "./liveConversations.ts";
import {pageRoles} from "./pageRoles.ts";
import {useAppSelector, useRefreshUnreadMessages, useUserRole} from "./store/hooks.ts";
import {t} from "./translations.ts";

// Kod mikrofrontendu jest pobierany z jego własnego serwera dopiero po wejściu na daną stronę.
const GroupsApp = lazy(() => import("groups/GroupsApp"));
const MessagesApp = lazy(() => import("messages/MessagesApp"));

function App() {
  const role = useUserRole();
  const userId = useAppSelector((state) => state.userData.userId);
  const unreadMessages = useAppSelector((state) => state.unreadMessages);
  const refreshUnreadMessages = useRefreshUnreadMessages();

  return (
    <>
      <GlobalLoader/>
      <Notifications/>
      <Routes>
        <Route path="/" element={<HomePage/>}/>
        <Route path="/dashboard" element={
          <ProtectedRoute>
            <DashboardLayout/>
          </ProtectedRoute>
        }>
          {/* Rodzic zaczyna od swoich dzieci, a pracownicy od statystyk przedszkola. */}
          <Route index element={role === "Parent" ? <ChildrenPage/> : <Dashboard/>}/>
          <Route path="students" element={<RoleBasedRoute allowedRoles={pageRoles.students}/>}>
            <Route index element={<StudentsPage/>}/>
            <Route path=":id" element={<StudentDetailPage/>}/>
          </Route>
          <Route path="teachers" element={
            <RoleBasedRoute allowedRoles={pageRoles.teachers}><TeachersPage/></RoleBasedRoute>
          }/>
          <Route path="parents" element={
            <RoleBasedRoute allowedRoles={pageRoles.parents}><ParentsPage/></RoleBasedRoute>
          }/>
          <Route path="children/:id/card" element={
            <RoleBasedRoute allowedRoles={pageRoles.childCard}><ChildCardPage/></RoleBasedRoute>
          }/>
          <Route path="groups" element={
            <RoleBasedRoute allowedRoles={pageRoles.groups}>
              <RemoteBoundary name={t("Groups")}>
                <GroupsApp role={role}/>
              </RemoteBoundary>
            </RoleBasedRoute>
          }/>
          <Route path="attendance" element={
            <RoleBasedRoute allowedRoles={pageRoles.attendance}><AttendancePage/></RoleBasedRoute>
          }/>
          <Route path="events" element={
            <RoleBasedRoute allowedRoles={pageRoles.events}><EventsPage/></RoleBasedRoute>
          }/>
          <Route path="users" element={
            <RoleBasedRoute allowedRoles={pageRoles.users}><UsersPage/></RoleBasedRoute>
          }/>
          <Route path="messages" element={
            <RoleBasedRoute allowedRoles={pageRoles.messages}>
              <RemoteBoundary name={t("Messages")}>
                <MessagesApp userId={userId} role={role} unread={unreadMessages}
                             onUnreadChange={refreshUnreadMessages} subscribe={subscribeToConversations}/>
              </RemoteBoundary>
            </RoleBasedRoute>
          }/>
          <Route path="not-authorized" element={<NotAuthorizedPage/>}/>
        </Route>
        <Route path="/settings" element={<ProtectedRoute><DashboardLayout/></ProtectedRoute>}>
          <Route index element={
            <RoleBasedRoute allowedRoles={pageRoles.settings}>
              <section className="p-4 lg:p-8 lg:pt-4">
                <h1 className="text-2xl font-extrabold">{t("Settings")}</h1>
                <p className="mt-2 text-preschoolMuted">{t("There is nothing to set here yet.")}</p>
              </section>
            </RoleBasedRoute>
          }/>
        </Route>
        <Route path="/login" element={<Login/>}/>
        <Route path="/register" element={<Register/>}/>
        <Route path="/logout" element={<Logout/>}/>
        <Route path="*" element={<NotFoundPage/>}/>
      </Routes>
    </>

  )
}

export default App;
