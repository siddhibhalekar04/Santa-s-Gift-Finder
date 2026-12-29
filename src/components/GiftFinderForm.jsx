import { useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  Gift,
  IndianRupee,
  Loader2,
  RotateCcw,
  Sparkles,
  User,
} from 'lucide-react';
import {
  BUDGET_PRESETS,
  GIFT_TYPES,
  INTERESTS,
  RELATIONSHIPS,
} from '../data/constants';
import { validateGiftForm } from '../utils/recommendationEngine';
import { CutePineTree } from './FestiveDecorations';

export default function GiftFinderForm({
  values,
  onChange,
  onSubmit,
  onClear,
  isSearching,
}) {
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [submitAttempted, setSubmitAttempted] = useState(false);

  const ageRef = useRef(null);
  const interestsRef = useRef(null);
  const minBudgetRef = useRef(null);
  const maxBudgetRef = useRef(null);

  const clearFieldError = (field) => {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleFieldChange = (field, value) => {
    onChange(field, value);
    clearFieldError(field);
    if (field === 'minBudget' || field === 'maxBudget') {
      clearFieldError('maxBudget');
    }
  };

  const handleBlur = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const fieldErrors = validateGiftForm(values);
    setErrors((prev) => ({
      ...prev,
      ...(fieldErrors[field] ? { [field]: fieldErrors[field] } : { [field]: undefined }),
    }));
  };

  const handleToggleInterest = (interest) => {
    const exists = values.interests.includes(interest);
    const updated = exists
      ? values.interests.filter((item) => item !== interest)
      : [...values.interests, interest];
    handleFieldChange('interests', updated);
  };

  const applyBudgetPreset = (preset) => {
    onChange('minBudget', String(preset.min));
    onChange('maxBudget', String(preset.max));
    clearFieldError('minBudget');
    clearFieldError('maxBudget');
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    setSubmitAttempted(true);
    const validationErrors = validateGiftForm(values);
    setErrors(validationErrors);

    const errorKeys = Object.keys(validationErrors);
    if (errorKeys.length > 0) {
      // Focus the first invalid control for accessibility & speed
      if (validationErrors.age && ageRef.current) {
        ageRef.current.focus();
      } else if (validationErrors.interests && interestsRef.current) {
        interestsRef.current.focus();
      } else if (validationErrors.minBudget && minBudgetRef.current) {
        minBudgetRef.current.focus();
      } else if (validationErrors.maxBudget && maxBudgetRef.current) {
        maxBudgetRef.current.focus();
      }
      return;
    }

    onSubmit(values);
  };

  const handleReset = () => {
    setErrors({});
    setTouched({});
    setSubmitAttempted(false);
    onClear();
  };

  const showErr = (field) => Boolean(errors[field] && (touched[field] || submitAttempted));
  const errorCount = Object.values(errors).filter(Boolean).length;

  return (
    <section
      id="find-gifts"
      className="relative py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="scroll-reveal relative mx-auto max-w-2xl text-center">
          <div className="pointer-events-none absolute -top-2 -left-16 hidden md:block" aria-hidden="true">
            <CutePineTree className="h-16 w-14 opacity-90" />
          </div>
          <div className="pointer-events-none absolute -top-2 -right-16 hidden md:block" aria-hidden="true">
            <CutePineTree className="h-16 w-14 opacity-90" />
          </div>
          <p className="inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-900/30 px-3.5 py-1 text-xs font-semibold tracking-wide text-emerald-300 uppercase">
            <Gift className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Interactive Gift Finder</span>
          </p>
          <h2
            id="finder-heading"
            className="mt-4 font-display text-3xl font-semibold tracking-tight text-ivory sm:text-4xl"
          >
            Tell Us Who You&apos;re Shopping For
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
            Our rule-based recommendation engine filters by budget and age, then ranks gifts
            using interests, relationship, and gifting style.
          </p>
        </div>

        <search>
          <form
            aria-labelledby="finder-heading"
            noValidate
            onSubmit={handleFormSubmit}
            className="glass-panel mt-10 rounded-3xl p-5 shadow-[0_24px_70px_rgba(0,0,0,0.45)] sm:p-8 lg:p-10"
          >
            {/* Validation Summary */}
            {submitAttempted && errorCount > 0 && (
              <div
                role="alert"
                className="mb-7 flex items-start gap-3 rounded-2xl border border-crimson-500/40 bg-crimson-700/20 px-4 py-3.5 text-sm text-crimson-200"
              >
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-crimson-400" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-ivory">
                    Please review {errorCount} field{errorCount > 1 ? 's' : ''} before finding gifts.
                  </p>
                  <p className="mt-0.5 text-xs text-crimson-200/90">
                    Highlighted items below explain what needs to be updated.
                  </p>
                </div>
              </div>
            )}

            <div className="space-y-8">
              {/* Row 1: Name & Age */}
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="recipient-name"
                    className="mb-2 flex items-center gap-2 text-sm font-medium text-ivory"
                  >
                    <User className="h-4 w-4 text-gold-400" aria-hidden="true" />
                    <span>Recipient name</span>
                    <span className="text-xs font-normal text-slate-400">(optional)</span>
                  </label>
                  <input
                    id="recipient-name"
                    name="recipientName"
                    type="text"
                    maxLength={40}
                    autoComplete="given-name"
                    placeholder="e.g., Aarav, Priya, Mom"
                    value={values.recipientName}
                    onChange={(e) => handleFieldChange('recipientName', e.target.value)}
                    className="min-h-[48px] w-full rounded-xl border border-white/15 bg-navy-950/75 px-4 text-ivory placeholder:text-slate-500 transition-colors hover:border-white/25 focus:border-gold-400"
                  />
                </div>

                <div>
                  <label
                    htmlFor="recipient-age"
                    className="mb-2 flex items-center gap-1.5 text-sm font-medium text-ivory"
                  >
                    <span>Age (years)</span>
                    <span className="text-crimson-400" aria-hidden="true">*</span>
                  </label>
                  <input
                    ref={ageRef}
                    id="recipient-age"
                    name="age"
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    required
                    placeholder="e.g., 24"
                    value={values.age}
                    onChange={(e) =>
                      handleFieldChange('age', e.target.value.replace(/[^\d]/g, '').slice(0, 3))
                    }
                    onBlur={() => handleBlur('age')}
                    aria-invalid={showErr('age') ? 'true' : undefined}
                    aria-describedby={showErr('age') ? 'age-error' : 'age-hint'}
                    className={`tabular-nums min-h-[48px] w-full rounded-xl border bg-navy-950/75 px-4 text-ivory placeholder:text-slate-500 transition-colors ${
                      showErr('age')
                        ? 'border-crimson-400 focus:border-crimson-400'
                        : 'border-white/15 hover:border-white/25 focus:border-gold-400'
                    }`}
                  />
                  {showErr('age') ? (
                    <p id="age-error" className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-crimson-300">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      {errors.age}
                    </p>
                  ) : (
                    <p id="age-hint" className="mt-1.5 text-xs text-slate-400">
                      Helps filter age-appropriate gifts (1–110 years).
                    </p>
                  )}
                </div>
              </div>

              {/* Row 2: Relationship */}
              <fieldset>
                <legend className="mb-3 flex items-center gap-1.5 text-sm font-medium text-ivory">
                  <span>Relationship</span>
                  <span className="text-crimson-400" aria-hidden="true">*</span>
                </legend>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {RELATIONSHIPS.map((rel) => {
                    const id = `rel-${rel.toLowerCase()}`;
                    const checked = values.relationship === rel;
                    return (
                      <div key={rel} className="relative">
                        <input
                          id={id}
                          name="relationship"
                          type="radio"
                          value={rel}
                          checked={checked}
                          onChange={() => handleFieldChange('relationship', rel)}
                          className="peer visually-hidden"
                        />
                        <label
                          htmlFor={id}
                          className={`flex min-h-[44px] cursor-pointer items-center justify-center rounded-xl border px-3 py-2 text-sm font-medium transition-all peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-gold-400 ${
                            checked
                              ? 'border-gold-400/70 bg-gold-500/15 text-gold-200 shadow-[0_0_0_1px_rgba(212,175,55,0.2)]'
                              : 'border-white/10 bg-navy-950/60 text-slate-300 hover:border-white/25 hover:bg-navy-850 hover:text-ivory'
                          }`}
                        >
                          {rel}
                        </label>
                      </div>
                    );
                  })}
                </div>
              </fieldset>

              {/* Row 3: Interests Multi-Select */}
              <fieldset>
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <legend className="flex items-center gap-1.5 text-sm font-medium text-ivory">
                    <span>Interests</span>
                    <span className="text-crimson-400" aria-hidden="true">*</span>
                    <span className="ml-1 text-xs font-normal text-slate-400">
                      (choose one or more)
                    </span>
                  </legend>
                  <span
                    className={`tabular-nums rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      values.interests.length > 0
                        ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-400/30'
                        : 'bg-white/5 text-slate-400 border border-white/10'
                    }`}
                  >
                    {values.interests.length} selected
                  </span>
                </div>

                <div className="flex flex-wrap gap-2.5">
                  {INTERESTS.map((interest, idx) => {
                    const id = `interest-${interest.toLowerCase().replace(/\s+/g, '-')}`;
                    const checked = values.interests.includes(interest);
                    return (
                      <div key={interest} className="relative">
                        <input
                          ref={idx === 0 ? interestsRef : undefined}
                          id={id}
                          name="interests"
                          type="checkbox"
                          value={interest}
                          checked={checked}
                          onChange={() => handleToggleInterest(interest)}
                          aria-invalid={showErr('interests') ? 'true' : undefined}
                          aria-describedby={showErr('interests') ? 'interests-error' : undefined}
                          className="peer visually-hidden"
                        />
                        <label
                          htmlFor={id}
                          className={`inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-medium transition-all peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-gold-400 ${
                            checked
                              ? 'border-emerald-400/60 bg-emerald-800/50 text-emerald-200 shadow-[0_0_0_1px_rgba(52,211,153,0.18)]'
                              : 'border-white/12 bg-navy-950/60 text-slate-300 hover:border-white/25 hover:bg-navy-850 hover:text-ivory'
                          }`}
                        >
                          {checked && (
                            <Check className="h-3.5 w-3.5 shrink-0 text-emerald-300" aria-hidden="true" />
                          )}
                          <span>{interest}</span>
                        </label>
                      </div>
                    );
                  })}
                </div>
                {showErr('interests') && (
                  <p id="interests-error" className="mt-2.5 flex items-center gap-1.5 text-xs font-medium text-crimson-300">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    {errors.interests}
                  </p>
                )}
              </fieldset>

              {/* Row 4: Budget Range */}
              <fieldset>
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <legend className="flex items-center gap-1.5 text-sm font-medium text-ivory">
                    <IndianRupee className="h-4 w-4 text-gold-400" aria-hidden="true" />
                    <span>Budget range (INR)</span>
                    <span className="text-crimson-400" aria-hidden="true">*</span>
                  </legend>
                  <div className="flex flex-wrap gap-1.5">
                    {BUDGET_PRESETS.map((preset) => {
                      const active =
                        Number(values.minBudget) === preset.min &&
                        Number(values.maxBudget) === preset.max;
                      return (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() => applyBudgetPreset(preset)}
                          className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                            active
                              ? 'border-gold-400/50 bg-gold-500/15 text-gold-200'
                              : 'border-white/10 bg-white/5 text-slate-400 hover:border-white/25 hover:text-ivory'
                          }`}
                        >
                          {preset.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="min-budget" className="mb-1.5 block text-xs font-medium text-slate-300">
                      Minimum budget (₹)
                    </label>
                    <div className="relative">
                      <span
                        className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-sm font-semibold text-gold-300"
                        aria-hidden="true"
                      >
                        ₹
                      </span>
                      <input
                        ref={minBudgetRef}
                        id="min-budget"
                        name="minBudget"
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        required
                        placeholder="500"
                        value={values.minBudget}
                        onChange={(e) =>
                          handleFieldChange(
                            'minBudget',
                            e.target.value.replace(/[^\d]/g, '').slice(0, 6)
                          )
                        }
                        onBlur={() => handleBlur('minBudget')}
                        aria-invalid={showErr('minBudget') ? 'true' : undefined}
                        aria-describedby={showErr('minBudget') ? 'min-budget-error' : undefined}
                        className={`tabular-nums min-h-[48px] w-full rounded-xl border bg-navy-950/75 pr-4 pl-9 text-ivory placeholder:text-slate-500 transition-colors ${
                          showErr('minBudget')
                            ? 'border-crimson-400 focus:border-crimson-400'
                            : 'border-white/15 hover:border-white/25 focus:border-gold-400'
                        }`}
                      />
                    </div>
                    {showErr('minBudget') && (
                      <p id="min-budget-error" className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-crimson-300">
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        {errors.minBudget}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="max-budget" className="mb-1.5 block text-xs font-medium text-slate-300">
                      Maximum budget (₹)
                    </label>
                    <div className="relative">
                      <span
                        className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-sm font-semibold text-gold-300"
                        aria-hidden="true"
                      >
                        ₹
                      </span>
                      <input
                        ref={maxBudgetRef}
                        id="max-budget"
                        name="maxBudget"
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        required
                        placeholder="5000"
                        value={values.maxBudget}
                        onChange={(e) =>
                          handleFieldChange(
                            'maxBudget',
                            e.target.value.replace(/[^\d]/g, '').slice(0, 6)
                          )
                        }
                        onBlur={() => handleBlur('maxBudget')}
                        aria-invalid={showErr('maxBudget') ? 'true' : undefined}
                        aria-describedby={showErr('maxBudget') ? 'max-budget-error' : undefined}
                        className={`tabular-nums min-h-[48px] w-full rounded-xl border bg-navy-950/75 pr-4 pl-9 text-ivory placeholder:text-slate-500 transition-colors ${
                          showErr('maxBudget')
                            ? 'border-crimson-400 focus:border-crimson-400'
                            : 'border-white/15 hover:border-white/25 focus:border-gold-400'
                        }`}
                      />
                    </div>
                    {showErr('maxBudget') && (
                      <p id="max-budget-error" className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-crimson-300">
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        {errors.maxBudget}
                      </p>
                    )}
                  </div>
                </div>
              </fieldset>

              {/* Row 5: Gift Type */}
              <fieldset>
                <legend className="mb-3 flex items-center gap-1.5 text-sm font-medium text-ivory">
                  <span>Preferred gift style</span>
                  <span className="text-crimson-400" aria-hidden="true">*</span>
                </legend>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                  {GIFT_TYPES.map((type) => {
                    const id = `type-${type.value.toLowerCase()}`;
                    const checked = values.giftType === type.value;
                    return (
                      <div key={type.value} className="relative">
                        <input
                          id={id}
                          name="giftType"
                          type="radio"
                          value={type.value}
                          checked={checked}
                          onChange={() => handleFieldChange('giftType', type.value)}
                          className="peer visually-hidden"
                        />
                        <label
                          htmlFor={id}
                          className={`flex h-full min-h-[68px] cursor-pointer flex-col justify-center rounded-xl border px-4 py-3 transition-all peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-gold-400 ${
                            checked
                              ? 'border-gold-400/70 bg-gold-500/12 shadow-[0_0_0_1px_rgba(212,175,55,0.2)]'
                              : 'border-white/10 bg-navy-950/60 hover:border-white/25 hover:bg-navy-850'
                          }`}
                        >
                          <span
                            className={`text-sm font-semibold ${
                              checked ? 'text-gold-200' : 'text-ivory'
                            }`}
                          >
                            {type.label}
                          </span>
                          <span className="mt-0.5 text-xs text-slate-400">
                            {type.description}
                          </span>
                        </label>
                      </div>
                    );
                  })}
                </div>
              </fieldset>
            </div>

            {/* Form Actions */}
            <div className="mt-9 flex flex-col-reverse items-stretch justify-between gap-3 border-t border-white/10 pt-6 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-white/12 bg-white/5 px-5 py-2.5 text-sm font-medium text-slate-300 transition-colors hover:border-white/25 hover:bg-white/10 hover:text-ivory"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Clear Filters</span>
              </button>

              <button
                type="submit"
                disabled={isSearching}
                className="inline-flex min-h-[50px] items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-emerald-700 via-emerald-600 to-emerald-700 px-8 py-3 text-sm font-semibold text-ivory shadow-[0_12px_30px_rgba(16,185,129,0.24)] ring-1 ring-emerald-400/35 transition-all duration-200 hover:-translate-y-0.5 hover:from-emerald-600 hover:to-emerald-600 hover:shadow-[0_16px_38px_rgba(16,185,129,0.34)] disabled:cursor-wait disabled:opacity-80 disabled:hover:translate-y-0"
              >
                {isSearching ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin-gentle" aria-hidden="true" />
                    <span>Ranking matches...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4 text-gold-200" aria-hidden="true" />
                    <span>Generate Recommendations</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </search>
      </div>
    </section>
  );
}
