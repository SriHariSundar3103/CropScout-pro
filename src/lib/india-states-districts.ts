import data from './india-states-districts.json';

type State = {
    state: string;
    districts: string[];
}

type IndianStatesAndDistricts = {
    states: State[];
}

export const IndianStatesAndDistricts: IndianStatesAndDistricts = data;
