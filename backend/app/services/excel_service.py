import os
import pandas as pd


def load_table_file(file_path: str):
    ext = os.path.splitext(file_path)[1].lower()

    if ext in [".xlsx", ".xls"]:
        return pd.read_excel(file_path)
    elif ext == ".csv":
        return pd.read_csv(file_path)
    else:
        raise ValueError("Unsupported file format. Please upload .xlsx, .xls, or .csv")


def get_excel_summary(file_path: str):
    df = load_table_file(file_path)

    return {
        "rows": int(len(df)),
        "columns": list(df.columns),
        "preview": df.head(5).fillna("").to_dict(orient="records")
    }


def get_excel_dashboard(file_path: str):
    df = load_table_file(file_path)

    numeric_cols = df.select_dtypes(include=["number"]).columns.tolist()
    object_cols = df.select_dtypes(include=["object"]).columns.tolist()

    summary_cards = {
        "total_rows": int(len(df)),
        "total_columns": int(len(df.columns)),
        "numeric_columns": len(numeric_cols),
        "text_columns": len(object_cols),
    }

    averages = []
    for col in numeric_cols[:5]:
        averages.append({
            "name": col,
            "value": float(df[col].fillna(0).mean())
        })

    bar_chart = averages

    pie_chart = []
    if object_cols:
        first_cat_col = object_cols[0]
        counts = df[first_cat_col].astype(str).value_counts().head(5)
        pie_chart = [
            {"name": str(index), "value": int(value)}
            for index, value in counts.items()
        ]

    return {
        "summary_cards": summary_cards,
        "bar_chart": bar_chart,
        "pie_chart": pie_chart,
        "preview": df.head(10).fillna("").to_dict(orient="records"),
        "columns": list(df.columns)
    }


def build_excel_context(file_path: str, max_rows: int = 10):
    """
    Build a compact text context from Excel/CSV data for Llama.
    This lets the chatbot answer questions about the uploaded table.
    """
    df = load_table_file(file_path)

    numeric_cols = df.select_dtypes(include=["number"]).columns.tolist()
    object_cols = df.select_dtypes(include=["object"]).columns.tolist()

    lines = []
    lines.append(f"Total rows: {len(df)}")
    lines.append(f"Total columns: {len(df.columns)}")
    lines.append(f"Columns: {', '.join(df.columns.astype(str))}")

    if numeric_cols:
        lines.append(f"Numeric columns: {', '.join(numeric_cols)}")
        for col in numeric_cols[:5]:
            lines.append(
                f"{col} -> min: {df[col].fillna(0).min()}, "
                f"max: {df[col].fillna(0).max()}, "
                f"avg: {round(float(df[col].fillna(0).mean()), 2)}"
            )

    if object_cols:
        lines.append(f"Text columns: {', '.join(object_cols)}")
        first_cat_col = object_cols[0]
        top_values = df[first_cat_col].astype(str).value_counts().head(5)
        lines.append(f"Top values in {first_cat_col}:")
        for key, val in top_values.items():
            lines.append(f"- {key}: {val}")

    preview_df = df.head(max_rows).fillna("")
    lines.append("Preview rows:")
    lines.append(preview_df.to_string(index=False))

    return "\n".join(lines)