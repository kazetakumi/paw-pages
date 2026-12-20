import { len, realDate } from '#lib/date';

// Reads and validates the pet form fields. Shared by add and edit.
export function readPet(f: FormData, today: string) {
  const s = (k: string) => String(f.get(k) ?? '').trim();
  const values = { name: s('name'), species: s('species'), breed: s('breed'), sex: s('sex'), dob: s('dob'), approx: f.get('approx') === 'on' };
  const errors: Record<string, string> = {};
  if (!values.name) errors.name = 'Enter a name.';
  else if (len(values.name) > 60) errors.name = 'Use 60 characters or fewer.';
  if (!values.species) errors.species = 'Enter a species.';
  else if (len(values.species) > 40) errors.species = 'Use 40 characters or fewer.';
  if (len(values.breed) > 60) errors.breed = 'Use 60 characters or fewer.';
  if (values.sex && values.sex !== 'male' && values.sex !== 'female') errors.sex = 'Choose male, female or leave it empty.';
  if (values.dob) {
    if (!realDate(values.dob)) errors.dob = 'Enter a real date.';
    else if (values.dob > today) errors.dob = 'Date of birth cannot be in the future.';
  } else if (values.approx) errors.dob = 'Enter a date of birth, or clear "approximate".';
  return { values, errors };
}
