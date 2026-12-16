interface TimedEvent {
	id: string;
	startTime: Date;
	endTime: Date;
}

export interface LaneLayout {
	lane: number;
	laneCount: number;
}

export interface EventAssignment<T extends TimedEvent> {
	event: T;
	lane: number;
	laneCount: number;
}

// 重なり合うイベント群をクラスタに分け、各クラスタ内でレーンを割り当てる
export function layoutEventClusters<T extends TimedEvent>(events: T[]) {
	if (events.length === 0) {
		return [];
	}

	const sorted = [...events].sort(
		(a, b) =>
			a.startTime.getTime() - b.startTime.getTime() ||
			b.endTime.getTime() - a.endTime.getTime(),
	);

	interface EventClusterLayout<T extends TimedEvent> {
		eventAssignments: EventAssignment<T>[];
		laneCount: number;
	}

	const clusters: EventClusterLayout<T>[] = [];
	let cluster: T[] = [];
	let clusterEnd = Number.NEGATIVE_INFINITY;

	const flushCluster = () => {
		if (cluster.length === 0) {
			return;
		}

		// 各イベントにレーンを割り当て（終了済みレーンを再利用）
		const laneEnds: number[] = [];
		const eventAssignments = cluster.map((event) => {
			const start = event.startTime.getTime();
			const end = event.endTime.getTime();
			let lane = laneEnds.findIndex((laneEnd) => laneEnd <= start);

			if (lane === -1) {
				lane = laneEnds.length;
				laneEnds.push(end);
			} else {
				laneEnds[lane] = end;
			}

			return { event, lane };
		});

		const laneCount = laneEnds.length;
		clusters.push({
			laneCount,
			eventAssignments: eventAssignments.map(({ event, lane }) => ({
				event,
				lane,
				laneCount,
			})),
		});
		cluster = [];
	};

	sorted.forEach((event) => {
		const start = event.startTime.getTime();
		const end = event.endTime.getTime();
		// クラスタの最遅終了時刻を超えて始まるイベントは新しいクラスタ
		if (cluster.length > 0 && start >= clusterEnd) {
			flushCluster();
		}
		cluster.push(event);
		clusterEnd = Math.max(clusterEnd, end);
	});
	flushCluster();

	return clusters;
}
