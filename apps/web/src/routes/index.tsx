import { ArrowRight } from "@lms-repo/ui/assets/icons/arrow-right";
import { DefaultButton, OutlineButton } from "@lms-repo/ui/components/button";
import { LazyMotionProvider } from "@lms-repo/ui/components/lazymotion-provider";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
	type ComponentType,
	lazy,
	Suspense,
	useEffect,
	useRef,
	useState,
} from "react";
import { Footer } from "@/components/landing/footer";
import { HeroSection } from "@/components/landing/hero-section";

// ファーストビューより下のセクションは IntersectionObserver で可視領域に
// 近づいてから import() し、初回表示に必要な JS を削減する
function deferredSection(
	minHeight: string,
	loader: () => Promise<{ default: ComponentType }>,
) {
	const LazyComponent = lazy(loader);

	function DeferredSection() {
		const ref = useRef<HTMLDivElement>(null);
		const [shouldLoad, setShouldLoad] = useState(false);

		useEffect(() => {
			const el = ref.current;
			if (!el || shouldLoad) {
				return;
			}

			const observer = new IntersectionObserver(
				([entry]) => {
					if (entry?.isIntersecting) {
						setShouldLoad(true);
						observer.disconnect();
					}
				},
				{ rootMargin: "300px" },
			);
			observer.observe(el);
			return () => observer.disconnect();
		}, [shouldLoad]);

		return (
			<div ref={ref} className={shouldLoad ? undefined : minHeight}>
				{shouldLoad ? (
					<Suspense fallback={<div className={minHeight} />}>
						<LazyComponent />
					</Suspense>
				) : null}
			</div>
		);
	}

	return DeferredSection;
}

const FeaturesSection = deferredSection("min-h-[140svh] md:min-h-[60svh]", () =>
	import("@/components/landing/features-section").then((m) => ({
		default: m.FeaturesSection,
	})),
);
const DeviceShowcase = deferredSection("min-h-[200svh] md:min-h-[85svh]", () =>
	import("@/components/landing/device-showcase").then((m) => ({
		default: m.DeviceShowcase,
	})),
);
const VideoTutorial = deferredSection("min-h-[180svh] md:min-h-[110svh]", () =>
	import("@/components/landing/video-tutorial").then((m) => ({
		default: m.VideoTutorial,
	})),
);

export const Route = createFileRoute("/")({
	component: HomeComponent,
	head: () => ({
		meta: [
			{
				title: "ホーム | LMS-repo",
			},
		],
	}),
});

function HomeComponent() {
	return (
		<div className="flex min-h-screen flex-col">
			<LazyMotionProvider>
				<HeroSection>
					<div className="flex items-center gap-6">
						<Link to="/sign-up">
							<OutlineButton size="lg" className="flex items-center gap-2">
								はじめての方
								<ArrowRight />
							</OutlineButton>
						</Link>
						<Link to="/dashboard">
							<DefaultButton size="lg" className="flex items-center gap-2">
								ダッシュボードへ
								<ArrowRight />
							</DefaultButton>
						</Link>
					</div>
				</HeroSection>
				<FeaturesSection />
				<DeviceShowcase />
				<VideoTutorial />
				<Footer />
			</LazyMotionProvider>
		</div>
	);
}
