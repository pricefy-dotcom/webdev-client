"use client";
import { ReactNode, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { FaAlignJustify } from "react-icons/fa6";
import CourseNavigation from "./Navigation";
import Breadcrumb from "./Breadcrumb";
import { useCoursesStore } from "../../store/coursesStore";
import { useEnrollmentsStore } from "../../store/enrollmentsStore";
import { useAccountContext } from "../../account/AccountContext";
import * as client from "../client";
export default function CoursesLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  const { cid } = useParams();
  const courseId = typeof cid === "string" ? cid : "";
  const courses = useCoursesStore((state) => state.courses);
  const setCourses = useCoursesStore((state) => state.setCourses);
  const course = courses.find((c) => c._id === courseId);
  // After a refresh the store is empty, so fetch the courses again
  useEffect(() => {
    if (!course) {
      client.fetchAllCourses().then(setCourses);
    }
  }, [course, setCourses]);
  const [showCourseNav, setShowCourseNav] = useState(true);
  const { currentUser } = useAccountContext();
  const router = useRouter();
  const isEnrolled = useEnrollmentsStore((state) =>
    state.enrollments.some(
      (e) => e.user === currentUser?._id && e.course === courseId,
    ),
  );
  const enrollmentsLoaded = useEnrollmentsStore((state) => state.loaded);
  // Only signed-in users are limited to their enrolled courses;
  // visitors who are not signed in can open every course.
  // Wait until enrollments have loaded so a page refresh doesn't redirect.
  const blocked = !!currentUser && enrollmentsLoaded && !isEnrolled;
  useEffect(() => {
    if (blocked) {
      router.push("/dashboard");
    }
  }, [blocked, router]);
  if (blocked) return null;
  return (
    <div id="wd-courses">
      <h2 className="text-2xl font-semibold text-red-600">
        <FaAlignJustify
          className="me-4 mb-1 inline cursor-pointer text-xl"
          onClick={() => setShowCourseNav(!showCourseNav)}
          title="Toggle course navigation"
        />
        <Breadcrumb course={course} />
        <span className="ms-2 text-sm text-gray-500">({course?._id})</span>
      </h2>
      <hr className="my-3" />
      <div className="flex gap-4">
        {showCourseNav ? (
          <div className="hidden w-[140px] shrink-0 md:block">
            <CourseNavigation cid={courseId} />
          </div>
        ) : null}
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  );
}