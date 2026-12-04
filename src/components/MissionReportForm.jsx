import { useReducer, useRef } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { submitMissionReport } from "../api";

const initialState = {
  startKm: "",
  endKm: "",
  fuelLitres: "",
  note: "",
  errors: {},
};

function reducer(state, action) {
  switch (action.type) {
    case "FIELD_CHANGED":
      return {
        ...state,
        [action.field]: action.value,
        errors: { ...state.errors, [action.field]: "" },
      };
    case "VALIDATION_FAILED":
      return { ...state, errors: action.errors };
    case "SERVER_FIELD_ERRORS":
      return { ...state, errors: { ...state.errors, ...action.errors } };
    case "RESET_FROM_SERVER":
      return {
        startKm: action.data.startKm ?? "",
        endKm: action.data.endKm ?? "",
        fuelLitres: action.data.fuelLitres ?? "",
        note: action.data.note ?? "",
        errors: {},
      };
    default:
      return state;
  }
}

export default function MissionReportForm({ trip }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const queryClient = useQueryClient();

  const startKmRef = useRef(null);
  const endKmRef = useRef(null);
  const fuelRef = useRef(null);

  const mutation = useMutation({
    mutationFn: (body) => submitMissionReport(trip._id, body),
    onSuccess: (data) => {
      dispatch({
        type: "RESET_FROM_SERVER",
        data: data.trajet || data,
      });
      queryClient.invalidateQueries({
        queryKey: ["private", "chauffeur", "trips"],
      });
    },
    onError: (error) => {
      if (error.fieldErrors) {
        dispatch({ type: "SERVER_FIELD_ERRORS", errors: error.fieldErrors });
      }
    },
  });

  function handleSubmit(event) {
    event.preventDefault();

    const errors = {};

    if (!state.startKm || Number(state.startKm) < 0) {
      errors.startKm = "Kilométrage départ invalide (nombre positif requis).";
    }
    if (!state.endKm || Number(state.endKm) <= Number(state.startKm)) {
      errors.endKm = "L'arrivée doit être supérieure au départ.";
    }
    if (!state.fuelLitres || Number(state.fuelLitres) < 0) {
      errors.fuelLitres = "Volume de gasoil invalide (nombre positif requis).";
    }

    if (Object.keys(errors).length > 0) {
      dispatch({ type: "VALIDATION_FAILED", errors });

      if (errors.startKm) startKmRef.current?.focus();
      else if (errors.endKm) endKmRef.current?.focus();
      else if (errors.fuelLitres) fuelRef.current?.focus();

      return;
    }

    mutation.mutate({
      startKm: Number(state.startKm),
      endKm: Number(state.endKm),
      fuelLitres: Number(state.fuelLitres),
      note: state.note,
    });
  }

  function renderField({ name, label, unit, ref }) {
    const hasError = !!state.errors[name];
    return (
      <div className="form-field">
        <label htmlFor={name}>
          {label} {unit && <small>({unit})</small>}
        </label>
        <input
          id={name}
          name={name}
          ref={ref}
          type="number"
          min="0"
          step="any"
          value={state[name]}
          onChange={(e) =>
            dispatch({ type: "FIELD_CHANGED", field: name, value: e.target.value })
          }
          aria-invalid={hasError}
          aria-describedby={hasError ? `err-${name}` : undefined}
          disabled={mutation.isPending}
        />
        {hasError && (
          <p id={`err-${name}`} className="error" role="alert">
            {state.errors[name]}
          </p>
        )}
      </div>
    );
  }

  return (
    <form className="mission-form" onSubmit={handleSubmit} noValidate>
      <h3>Relevé de fin de mission</h3>

      {renderField({ name: "startKm", label: "Kilométrage départ", unit: "km", ref: startKmRef })}
      {renderField({ name: "endKm", label: "Kilométrage arrivée", unit: "km", ref: endKmRef })}
      {renderField({ name: "fuelLitres", label: "Volume de gasoil", unit: "L", ref: fuelRef })}

      <div className="form-field">
        <label htmlFor="note">Remarque</label>
        <textarea
          id="note"
          name="note"
          value={state.note}
          onChange={(e) =>
            dispatch({ type: "FIELD_CHANGED", field: "note", value: e.target.value })
          }
          disabled={mutation.isPending}
          rows={3}
        />
      </div>

      {mutation.isError && !mutation.error.fieldErrors && (
        <p className="error" role="alert">
          {mutation.error.message}
        </p>
      )}

      <div className="form-actions">
        <button type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? "Envoi..." : "Enregistrer le relevé"}
        </button>
      </div>
    </form>
  );
}