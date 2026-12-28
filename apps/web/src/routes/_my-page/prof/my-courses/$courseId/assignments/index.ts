import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute(
	"/_my-page/prof/my-courses/$courseId/assignments/",
)({
	beforeLoad: ({ params }) => {
		throw redirect({
			to: "/prof/my-courses/$courseId",
			params: {
				courseId: params.courseId,
			},
		});
	},
});
