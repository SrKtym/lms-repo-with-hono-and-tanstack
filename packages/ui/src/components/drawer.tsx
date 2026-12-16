import { Drawer } from "@heroui/react";

interface DefaultDrawerProps {
	isOpen: boolean;
	onOpenChange: (open: boolean) => void;
	heading?: string;
	variant?: "transparent" | "blur" | "opaque";
	children: React.ReactNode;
}

// 汎用ドロワー
export function DefaultDrawer({
	isOpen,
	onOpenChange,
	heading,
	variant = "transparent",
	children,
}: DefaultDrawerProps) {
	return (
		<Drawer.Backdrop
			isOpen={isOpen}
			onOpenChange={onOpenChange}
			variant={variant}
		>
			<Drawer.Content placement="right">
				<Drawer.CloseTrigger />
				<Drawer.Dialog>
					<Drawer.Header>
						<Drawer.Heading>{heading}</Drawer.Heading>
					</Drawer.Header>
					<Drawer.Body>{children}</Drawer.Body>
				</Drawer.Dialog>
			</Drawer.Content>
		</Drawer.Backdrop>
	);
}
