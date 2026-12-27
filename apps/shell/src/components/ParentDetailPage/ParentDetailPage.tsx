import ProfileCard from "../ProfileCard";

const ParentDetailPage = () => {

  return (
    <div className="flex flex-col items-start gap-6 p-4 lg:p-8 lg:pt-4 xl:flex-row">
      <div className="w-full xl:flex-1">
        <ProfileCard
          name="Leonard Snyder"
          about="Lorem ipsum, dolor sit amet. Concectetur adipiscing elit."
          photo="https://static.vecteezy.com/system/resources/previews/029/364/950/non_2x/3d-carton-of-boy-going-to-school-ai-photo.jpg"
          bloodType="A+"
          date="January 2025"
          email="leonardsnyder@gmail.com"
          phone="+48 609443221"
        />
      </div>
      <section className="w-full rounded-2xl bg-white p-6 ring-1 ring-preschoolLine xl:w-80">
        <h2 className="text-lg font-extrabold">Children</h2>
      </section>
    </div>
  )
};

export default ParentDetailPage;
