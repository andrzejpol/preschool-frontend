import {Route, Routes} from "react-router-dom";
import DashboardLayout from "./components/DashboardLayout";
import Dashboard from "./components/Dashboard";
import ProtectedRoute from "./components/ProtectedRoute";
import Login from "./components/Login";
import Register from "./components/Register";
import NotFoundPage from "./components/NotFoundPage";
import TeachersPage from "./components/TeachersPage";
import StudentsPage from "./components/StudentsPage";
import ParentsPage from "./components/ParentsPage";
import EventsPage from "./components/EventsPage";
import UsersPage from "./components/UsersPage";
import TeacherDetailPage from "./components/TeacherDetailPage";
import AttendancePage from "./components/AttendancePage";
import StudentDetailPage from "./components/StudentDetailPage";
import ParentDetailPage from "./components/ParentDetailPage";
import Logout from "./components/Logout";
import {lazy} from "react";
import {ToastContainer} from "react-toastify";
import GlobalLoader from "./components/GlobalLoader";
import RoleBasedRoute from "./components/RoleBasedRoute";
import NotAuthorizedPage from "./components/NonAuthorizedPage";
import RemoteBoundary from "./components/RemoteBoundary";
import {pageRoles} from "./pageRoles.ts";
import {useUserRole} from "./store/hooks.ts";

// Kod Groups jest pobierany z jego własnego serwera dopiero po wejściu na tę stronę.
const GroupsApp = lazy(() => import("groups/GroupsApp"));

function App() {
  const role = useUserRole();

  return (
    <>
      <GlobalLoader/>
      <ToastContainer position="top-right"
                      autoClose={3000}
                      closeOnClick/>
      <Routes>
        <Route path="/dashboard" element={
          <ProtectedRoute>
            <DashboardLayout/>
          </ProtectedRoute>
        }>
          <Route index element={<Dashboard/>}/>
          <Route path="students" element={<RoleBasedRoute allowedRoles={pageRoles.students}/>}>
            <Route index element={<StudentsPage/>}/>
            <Route path=":id" element={<StudentDetailPage/>}/>
          </Route>
          <Route path="teachers" element={<RoleBasedRoute allowedRoles={pageRoles.teachers}/>}>
            <Route index element={<TeachersPage/>}/>
            <Route path=":id" element={<TeacherDetailPage/>}/>
          </Route>
          <Route path="parents" element={<RoleBasedRoute allowedRoles={pageRoles.parents}/>}>
            <Route index element={<ParentsPage/>}/>
            <Route path=":id" element={<ParentDetailPage/>}/>
          </Route>
          <Route path="groups" element={
            <RoleBasedRoute allowedRoles={pageRoles.groups}>
              <RemoteBoundary name="Groups">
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
            <RoleBasedRoute allowedRoles={pageRoles.messages}><p>Messages</p></RoleBasedRoute>
          }/>
          <Route path="not-authorized" element={<NotAuthorizedPage/>}/>
        </Route>
        <Route path="/settings" element={
          <RoleBasedRoute allowedRoles={pageRoles.settings}><p>Settings</p></RoleBasedRoute>
        }/>
        <Route path="/login" element={<Login/>}/>
        <Route path="/register" element={<Register/>}/>
        <Route path="/logout" element={<Logout/>}/>
        <Route path="*" element={<NotFoundPage/>}/>
      </Routes>
    </>

  )
}

export default App;
