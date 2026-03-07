
'use client';

import { useEffect, useState } from "react";
import { IndianStatesAndDistricts } from "@/lib/india-states-districts";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";

interface StateDistrictSelectorProps {
  selectedState: string;
  onStateChange: (state: string) => void;
  selectedDistrict: string;
  onDistrictChange: (district: string) => void;
  stateError?: string;
  districtError?: string;
  stateName?: string;
  districtName?: string;
  stateId?: string;
  districtId?: string;
}

export function StateDistrictSelector({
  selectedState,
  onStateChange,
  selectedDistrict,
  onDistrictChange,
  stateError,
  districtError,
  stateName = 'state',
  districtName = 'district',
  stateId = 'state',
  districtId = 'district'
}: StateDistrictSelectorProps) {
  const [districts, setDistricts] = useState<string[]>([]);

  useEffect(() => {
    if (selectedState) {
      const stateData = IndianStatesAndDistricts.states.find(s => s.state === selectedState);
      setDistricts(stateData?.districts || []);
      onDistrictChange('');
    } else {
      setDistricts([]);
    }
  }, [selectedState, onDistrictChange]);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <div className="space-y-2">
        <Label htmlFor={stateId}>State</Label>
        <Select name={stateName} value={selectedState} onValueChange={onStateChange}>
          <SelectTrigger id={stateId}>
            <SelectValue placeholder="Select a state" />
          </SelectTrigger>
          <SelectContent>
            {IndianStatesAndDistricts.states.map(s => (
              <SelectItem key={s.state} value={s.state}>{s.state}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        {stateError && <p className="text-sm text-destructive">{stateError}</p>}
      </div>
      <div className="space-y-2">
        <Label htmlFor={districtId}>District</Label>
        <Select name={districtName} value={selectedDistrict} onValueChange={onDistrictChange} disabled={!selectedState}>
          <SelectTrigger id={districtId}>
            <SelectValue placeholder="Select a district" />
          </SelectTrigger>
          <SelectContent>
            {districts.map(d => (
              <SelectItem key={d} value={d}>{d}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        {districtError && <p className="text-sm text-destructive">{districtError}</p>}
      </div>
    </div>
  );
}

    