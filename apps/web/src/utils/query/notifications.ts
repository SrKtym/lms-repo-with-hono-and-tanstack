import { parseDatesInArray } from "@lms-repo/ui/utils/datetime";
import { client } from "../../lib/hono-client";

// 通知取得用のqueryFn
export const fetchNotificationsQueryFn = async (
	limit: number,
	offset: number,
) => {
	const res = await client.api.notifications.$get({
		query: {
			limit: limit.toString(),
			offset: offset.toString(),
		},
	});
	if (res.ok) {
		const data = await res.json();
		return parseDatesInArray(data, ["createdAt"]);
	}
	throw new Error("Failed to fetch notifications");
};

// 通知総数取得用のqueryFn
export const fetchNotificationsCountQueryFn = async (
	filter?: "all" | "unread" | "read",
) => {
	const queryParams: Record<string, string> = {};
	if (filter) {
		queryParams.filter = filter;
	}

	const res = await client.api.notifications.count.$get({
		query: queryParams,
	});
	if (res.ok) {
		const count = await res.json();
		return count;
	}
	throw new Error("Failed to fetch notifications count");
};
