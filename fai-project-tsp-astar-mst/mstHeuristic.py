from typing import List
from graph import Graph

class MSTHeuristic:
    def __init__(self, graph: Graph, start: int) -> None:
        self.graph = graph
        self.start = start

    def mst_cost_subset(self, nodes_subset: List[int]) -> int:
        k = len(nodes_subset)
        if k <= 1:
            return 0

        INF = 10**18
        in_mst = [False] * k
        min_edge = [INF] * k

        min_edge[0] = 0
        total_cost = 0

        for _ in range(k):
            v_index = -1
            best = INF
            for i in range(k):
                if (not in_mst[i]) and min_edge[i] < best:
                    best = min_edge[i]
                    v_index = i

            if v_index == -1:
                break

            in_mst[v_index] = True
            total_cost += best

            v = nodes_subset[v_index]

            for u_index, u in enumerate(nodes_subset):
                if in_mst[u_index]:
                    continue
                w = self.graph.weight[(v, u)]
                if w < min_edge[u_index]:
                    min_edge[u_index] = w

        return total_cost

    def evaluate(self, visited: List[int], current: int) -> int:
        remaining = []
        for v in range(1, self.graph.n + 1):
            if visited[v - 1] == 0:
                remaining.append(v)

        if not remaining:
            return 0

        subset = set(remaining)
        subset.add(current)
        subset.add(self.start)

        return self.mst_cost_subset(list(subset))