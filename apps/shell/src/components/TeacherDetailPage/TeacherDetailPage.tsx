import ProfileCard from "../ProfileCard";

const TeacherDetailPage = () => {

  return (
    <div className="p-4 lg:p-8 lg:pt-4">
      <ProfileCard
        name="Leonard Snyder"
        about="Lorem ipsum, dolor sit amet. Concectetur adipiscing elit."
        photo="https://media.istockphoto.com/id/1476170958/pl/zdj%C4%99cie/portret-m%C5%82odego-m%C4%99%C5%BCczyzny-gotowego-do-pracy-koncepcja-biznesowa.jpg?s=612x612&w=0&k=20&c=36MqHMKX0X1x53gwi8wLXeb1sXbamkBI3EfOiP5dl3k="
        bloodType="A+"
        date="January 2025"
        email="leonardsnyder@gmail.com"
        phone="+48 609443221"
      />
    </div>
  )
};

export default TeacherDetailPage;
