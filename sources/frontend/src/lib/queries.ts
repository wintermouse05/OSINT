import {useEffect, useRef, useState} from 'react';
import {useQuery, useQueryClient} from '@tanstack/react-query';
import {gateway} from '../data/gateway';
import {terminal} from '../data/types';
import type {Scan} from '../data/types';

export function useVisible(): boolean {
  const [visible, setVisible] = useState(document.visibilityState === 'visible');
  useEffect(() => {const update = (): void => setVisible(document.visibilityState === 'visible');
    document.addEventListener('visibilitychange', update); return () => document.removeEventListener('visibilitychange', update);}, []);
  return visible;
}
export function useProjects() {return useQuery({queryKey: ['projects'], queryFn: ({signal}) => gateway.listProjects(signal)});}
export function useProject(id: string) {return useQuery({queryKey: ['project', id], queryFn: ({signal}) => gateway.getProject(id, signal), enabled: Boolean(id)});}
export function useTools() {return useQuery({queryKey: ['tools'], queryFn: ({signal}) => gateway.listTools(signal), staleTime: 30_000});}
export function useScan(id: string) {
  const visible = useVisible();
  const client = useQueryClient();
  const previous = useRef<Scan['status'] | undefined>(undefined);
  const query = useQuery({queryKey: ['scan', id], queryFn: ({signal}) => gateway.getScan(id, signal), enabled: Boolean(id),
    refetchInterval: state => visible && state.state.data && !terminal(state.state.data.status) ? 2000 : false});
  useEffect(() => {
    const scan = query.data;
    if (!scan) return;
    const wasActive = previous.current !== undefined && !terminal(previous.current);
    previous.current = scan.status;
    if (wasActive && terminal(scan.status)) {
      void (async () => {
        const match = {predicate: (item: {queryKey: readonly unknown[]}) => ['assets', 'asset', 'comparison'].includes(String(item.queryKey[0])) && item.queryKey[1] === id};
        await client.cancelQueries(match);
        await client.invalidateQueries(match);
        await client.invalidateQueries({queryKey: ['history']});
      })();
    }
  }, [query.data, id, client]);
  return query;
}
export function useHistory(projectIds: string[]) {
  const visible = useVisible();
  return useQuery({queryKey: ['history', ...[...projectIds].sort()],
    queryFn: async ({signal}) => (await Promise.all(projectIds.map(id => gateway.listScans(id, signal)))).flat().sort((a, b) => b.created_at.localeCompare(a.created_at)),
    enabled: projectIds.length > 0, refetchInterval: state => visible && state.state.data?.some(scan => !terminal(scan.status)) ? 2000 : false});
}
