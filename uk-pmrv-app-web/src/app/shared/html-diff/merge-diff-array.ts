import { MethodTaskConnection, RegulatedActivity, SubInstallation } from 'pmrv-api';

import { DiffItem } from './diff-item.type';

export const mergeDiffArray = <T>(currentArray: Array<T>, previousArray: Array<T>): Array<DiffItem<T>> => {
  const resultArray: Array<DiffItem<T>> = [];
  const currentLength = currentArray?.length ?? 0;
  const previousLength = previousArray?.length ?? 0;
  const maxDiffArray = Math.max(currentLength, previousLength);

  for (let i = 0; i < maxDiffArray; i++) {
    resultArray.push({
      current: i >= currentLength ? undefined : currentArray[i],
      previous: i >= previousLength ? undefined : previousArray[i],
    });
  }

  return resultArray;
};

export const mergeDiffById = <T>(
  currentArray: Array<T>,
  previousArray: Array<T>,
  idSelector: (item: T) => string,
): Array<DiffItem<T>> => {
  // No previous data supplied (e.g. a standalone list page, not a variation review):
  // render every row as unchanged so nothing gets highlighted as newly added.
  if (previousArray == null) {
    return (currentArray ?? []).map((item) => ({ current: item, previous: item }));
  }

  const map = new Map<string, DiffItem<T>>();

  for (const item of previousArray ?? []) {
    const id = idSelector(item);
    if (!map.has(id)) {
      map.set(id, { previous: item });
    } else {
      map.get(id).previous = item;
    }
  }

  for (const item of currentArray ?? []) {
    const id = idSelector(item);
    if (!map.has(id)) {
      map.set(id, { current: item });
    } else {
      map.get(id).current = item;
    }
  }

  return Array.from(map.values());
};

export const mergeDiffRegulatorActivities = (
  currentArray: RegulatedActivity[],
  previousArray: RegulatedActivity[],
): DiffItem<RegulatedActivity>[] => {
  const map = new Map<string, DiffItem<RegulatedActivity>>();

  if (previousArray?.length) {
    for (const activity of previousArray) {
      if (!map.has(activity.id)) {
        map.set(activity.id, { previous: activity });
      } else {
        map.get(activity.id).previous = activity;
      }
    }
  }

  if (currentArray?.length) {
    for (const activity of currentArray) {
      if (!map.has(activity.id)) {
        map.set(activity.id, { current: activity });
      } else {
        map.get(activity.id).current = activity;
      }
    }
  }

  return Array.from(map.values()) ?? [];
};

type IndexedDiffItem<T> = {
  current?: T & { index: number };
  previous?: T;
};

export const mergeDiffSubInstallations = (
  currentArray: SubInstallation[],
  previousArray: SubInstallation[],
): IndexedDiffItem<SubInstallation>[] => {
  const map = new Map<string, IndexedDiffItem<SubInstallation>>();

  for (const subInstallation of previousArray ?? []) {
    if (!map.has(subInstallation.subInstallationNo)) {
      map.set(subInstallation.subInstallationNo, {
        previous: subInstallation,
      });
    } else {
      map.get(subInstallation.subInstallationNo)!.previous = subInstallation;
    }
  }

  currentArray?.forEach((subInstallation, index) => {
    const current = {
      ...subInstallation,
      index,
    };

    if (!map.has(subInstallation.subInstallationNo)) {
      map.set(subInstallation.subInstallationNo, { current });
    } else {
      map.get(subInstallation.subInstallationNo)!.current = current;
    }
  });

  return Array.from(map.values()) ?? [];
};

export const mergeDiffConnections = (
  currentArray: MethodTaskConnection[] | undefined,
  previousArray: MethodTaskConnection[] | undefined,
): DiffItem<MethodTaskConnection>[] => {
  const map = new Map<string, DiffItem<MethodTaskConnection>>();

  if (previousArray?.length) {
    for (const connection of previousArray) {
      if (!map.has(connection.itemId)) {
        map.set(connection.itemId, { previous: connection });
      } else {
        map.get(connection.itemId).previous = connection;
      }
    }
  }

  if (currentArray?.length) {
    for (const connection of currentArray) {
      if (!map.has(connection.itemId)) {
        map.set(connection.itemId, { current: connection });
      } else {
        map.get(connection.itemId).current = connection;
      }
    }
  }

  return Array.from(map.values()) ?? [];
};
