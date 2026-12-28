import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute(
	"/_my-page/_student/my-courses/$courseId/assignments/",
)({
	beforeLoad: ({ params }) => {
		throw redirect({
			to: "/my-courses/$courseId",
			params: {
				courseId: params.courseId,
			},
		});
	},
});
