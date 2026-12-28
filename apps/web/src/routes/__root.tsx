// ルートレイアウト

import { DangerIcon } from "@lms-repo/ui/assets/icons/danger";
import { NotFoundFace } from "@lms-repo/ui/assets/icons/not-found-face";
import { DefaultButton } from "@lms-repo/ui/components/button";
import { ThemeProvider } from "@lms-repo/ui/components/theme-provider";
import {
	createRootRouteWithContext,
	type ErrorComponentProps,
	HeadContent,
	Link,
	Outlet,
} from "@tanstack/react-router";
import { TanStackRouterDevtools } from "@tanstack/react-router-devtools";
import { BackgroundDecoration } from "@/components/background-decoration";
import "../index.css";

export const Route = createRootRouteWithContext()({
	component: RootComponent,
	errorComponent: ErrorComponent,
	notFoundComponent: NotFoundComponent,
	head: () => ({
		meta: [
			{
				title: "ホーム | LMS-repo",
			},
			{
				name: "description",
				content:
					"LMS-repoは大学生のための学習管理アプリケーションです。 時間割の作成、スケジュール・課題の管理機能を提供します。",
			},
		],
		links: [
			{
				rel: "icon",
				href: "/favicon.ico",
			},
		],
	}),
});

function RootComponent() {
	return (
		<>
			<HeadContent />
			<div className="min-h-screen">
				<BackgroundDecoration />

				{/* Main Content */}
				<div className="relative z-10">
					<ThemeProvider
						attribute="class"
						defaultTheme="dark"
						disableTransitionOnChange
						storageKey="vite-ui-theme"
					>
						<Outlet />
					</ThemeProvider>
				</div>
			</div>
			<TanStackRouterDevtools position="bottom-left" />
		</>
	);
}

// NotFoundコンポーネント
function NotFoundComponent() {
	return (
		<div className="flex min-h-screen items-center justify-center px-4">
			<div className="w-full max-w-md rounded-lg border border-gray-200 bg-white p-8 shadow-lg dark:border-gray-700 dark:bg-gray-800">
				<div className="mb-4 text-center">
					<div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-yellow-100 dark:bg-yellow-900">
						<NotFoundFace className="text-yellow-600 dark:text-yellow-400" />
					</div>
					<h1 className="mb-2 text-2xl font-bold text-gray-900 dark:text-white">
						ページが見つかりません
					</h1>
					<p className="mb-4 text-gray-600 dark:text-gray-400">
						申し訳ありません。指定されたページが見つかりませんでした。
					</p>
					<p className="mb-6 text-sm text-gray-500 dark:text-gray-400">
						URLが正しいか、またはページが移動または削除されていないか確認してください。
					</p>
				</div>
				<div className="flex flex-col gap-3">
					<Link to="/">
						<DefaultButton className="w-full">ホームに戻る</DefaultButton>
					</Link>
					<Link to="..">
						<DefaultButton variant="outline" className="w-full">
							前のページに戻る
						</DefaultButton>
					</Link>
				</div>
			</div>
		</div>
	);
}

// エラーコンポーネント
function ErrorComponent({ error }: ErrorComponentProps) {
	const errorMessage =
		error instanceof Error ? error.message : String(error) || "不明なエラー";
	return (
		<div className="flex min-h-screen items-center justify-center px-4">
			<div className="w-full max-w-md rounded-lg border border-gray-200 bg-white p-8 shadow-lg dark:border-gray-700 dark:bg-gray-800">
				<div className="mb-4 text-center">
					<div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-100 dark:bg-red-900">
						<DangerIcon
							width={32}
							height={32}
							className="text-red-600 dark:text-red-400"
						/>
					</div>
					<h1 className="mb-2 text-2xl font-bold text-gray-900 dark:text-white">
						エラーが発生しました
					</h1>
					<p className="mb-4 text-gray-600 dark:text-gray-400">
						申し訳ありません。予期しないエラーが発生しました。
					</p>
					{errorMessage && (
						<div className="mb-6 rounded-md bg-red-50 p-3 text-sm text-red-800 dark:bg-red-900/20 dark:text-red-400">
							{errorMessage}
						</div>
					)}
				</div>
				<div className="flex flex-col gap-3">
					<Link to=".">
						<DefaultButton className="w-full">ページを再読み込み</DefaultButton>
					</Link>
					<Link to="/">
						<DefaultButton variant="outline" className="w-full">
							ホームに戻る
						</DefaultButton>
					</Link>
				</div>
			</div>
		</div>
	);
}
