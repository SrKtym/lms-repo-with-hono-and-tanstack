import * as m from "motion/react-m";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { MenuActionButton } from "./button";

interface CustomPopoverItem {
	id: string;
	title: string;
	timeLabel?: string;
	description?: string;
	theme?: string;
	onEdit?: () => void;
	onDelete?: () => void;
}

interface CustomPopoverProps {
	onEdit?: () => void;
	onDelete?: () => void;
	onClose: () => void;
	position: { x: number; y: number };
	items?: CustomPopoverItem[];
}

// スケジュールと登録講義の編集・削除用のポップオーバー
export function CustomPopover({
	onEdit,
	onDelete,
	onClose,
	position,
	items,
}: CustomPopoverProps) {
	const menuRef = useRef<HTMLDivElement>(null);
	const [adjustedPosition, setAdjustedPosition] = useState(position);

	// ポップオーバーが画面外にはみ出さないようビューポート内に補正
	// DOM更新後、画面描画前に実行してちらつきを防ぐ
	useLayoutEffect(() => {
		const el = menuRef.current;
		if (!el) {
			return;
		}

		const margin = 8;
		// スケールアニメーションの影響を受けないよう offsetWidth/Height を使用
		const { offsetWidth: width, offsetHeight: height } = el;
		const maxX = window.innerWidth - width - margin;
		const maxY = window.innerHeight - height - margin;
		const x = Math.min(Math.max(position.x, margin), Math.max(maxX, margin));
		const y = Math.min(Math.max(position.y, margin), Math.max(maxY, margin));

		if (x !== position.x || y !== position.y) {
			setAdjustedPosition({ x, y });
		} else {
			setAdjustedPosition(position);
		}
	}, [position]);

	// メニュー外クリックで閉じる
	useEffect(() => {
		const handleClickOutside = (event: MouseEvent) => {
			if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
				onClose();
			}
		};

		document.addEventListener("mousedown", handleClickOutside);

		// アンマウント時にイベントリスナーを削除
		return () => document.removeEventListener("mousedown", handleClickOutside);
	}, [onClose]);

	return (
		<m.div
			ref={menuRef}
			initial={{ opacity: 0, scale: 0.8, y: -10 }}
			animate={{ opacity: 1, scale: 1, y: 0 }}
			exit={{ opacity: 0, scale: 0.8, y: -10 }}
			transition={{ duration: 0.2 }}
			className="fixed z-50 rounded-lg border border-gray-200 bg-white p-2 shadow-lg dark:border-gray-700 dark:bg-gray-800"
			style={{
				left: `${adjustedPosition.x}px`,
				top: `${adjustedPosition.y}px`,
			}}
		>
			{items ? (
				<div className="flex max-h-[min(15rem,60vh)] flex-col gap-2 overflow-y-auto p-2">
					{items.map((item) => (
						<div
							key={item.id}
							className="flex flex-col gap-1.5 rounded-md border border-gray-100 p-2 dark:border-gray-700"
						>
							<div className="flex items-center gap-1.5">
								{item.theme && (
									<span
										className="h-2.5 w-2.5 shrink-0 rounded-full"
										style={{ backgroundColor: item.theme }}
									/>
								)}
								<span className="truncate text-xs font-medium text-gray-800 dark:text-gray-100">
									{item.title}
								</span>
								{item.timeLabel && (
									<span className="ml-auto shrink-0 text-[10px] text-gray-500 dark:text-gray-400">
										{item.timeLabel}
									</span>
								)}
							</div>
							{item.description && (
								<p className="line-clamp-2 text-[11px] text-gray-500 dark:text-gray-400">
									{item.description}
								</p>
							)}
							{(item.onEdit || item.onDelete) && (
								<div className="flex gap-1">
									{item.onEdit && (
										<MenuActionButton
											type="edit"
											onClick={() => {
												item.onEdit?.();
												onClose();
											}}
										/>
									)}
									{item.onDelete && (
										<MenuActionButton
											type="delete"
											onClick={() => {
												item.onDelete?.();
												onClose();
											}}
										/>
									)}
								</div>
							)}
						</div>
					))}
				</div>
			) : (
				<div className="flex flex-col gap-1">
					{onEdit && (
						<MenuActionButton
							type="edit"
							onClick={() => {
								onEdit();
								onClose();
							}}
						/>
					)}
					{onDelete && (
						<MenuActionButton
							type="delete"
							onClick={() => {
								onDelete();
								onClose();
							}}
						/>
					)}
				</div>
			)}
		</m.div>
	);
}
