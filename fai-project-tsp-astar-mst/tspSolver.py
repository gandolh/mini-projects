
from typing import List, Tuple, Dict
import heapq
from graph import Graph
from mstHeuristic import MSTHeuristic


class TSPSolver:
    def __init__(self, graph: Graph, start: int = 1) -> None:
        self.graph = graph
        self.start = start
        self.heuristic = MSTHeuristic(graph, start)

    def solve(self) -> Tuple[List[int], int]:
        n = self.graph.n
        start = self.start
        visited_start = [0] * n
        visited_start[start - 1] = 1


        initial_h = self.heuristic.evaluate(visited_start, start)
        open_list: List[Tuple[int, int, int, List[int], List[int], bool]] = []
        heapq.heappush(open_list, (initial_h, 0, start, visited_start, [start], False))

        best_g: Dict[Tuple[int, Tuple[int, ...]], int] = {
            (start, tuple(visited_start)): 0
        }

        while open_list:
            f, g, current, visited, path, closed = heapq.heappop(open_list)

            if closed:
                return path, g

            if all(x == 1 for x in visited):
                if (current, start) not in self.graph.weight:
                    continue

                total_cost = g + self.graph.weight[(current, start)]
                heapq.heappush(open_list, (total_cost, total_cost, current, visited, path, True))
                continue

            for v in range(1, n + 1):
                if visited[v - 1] == 1:
                    continue
                
                if (current, v) not in self.graph.weight:
                    continue

                edge_cost = self.graph.weight[(current, v)]
                g_new = g + edge_cost

                new_visited = list(visited)
                new_visited[v - 1] = 1
                state_key = (v, tuple(new_visited))

                if state_key in best_g and g_new >= best_g[state_key]:
                    continue

                best_g[state_key] = g_new

                h = self.heuristic.evaluate(new_visited, v)
                f_new = g_new + h
                heapq.heappush(open_list, (f_new, g_new, v, new_visited, path + [v], False))

        raise ValueError("No Hamiltonian cycle found")
