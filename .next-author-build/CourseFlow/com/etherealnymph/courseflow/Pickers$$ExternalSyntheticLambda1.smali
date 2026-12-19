.class public final synthetic Lcom/etherealnymph/courseflow/Pickers$$ExternalSyntheticLambda1;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Landroid/app/DatePickerDialog$OnDateSetListener;


# instance fields
.field public final synthetic f$0:Lcom/etherealnymph/courseflow/Pickers$OnDate;


# direct methods
.method public synthetic constructor <init>(Lcom/etherealnymph/courseflow/Pickers$OnDate;)V
    .registers 2

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, Lcom/etherealnymph/courseflow/Pickers$$ExternalSyntheticLambda1;->f$0:Lcom/etherealnymph/courseflow/Pickers$OnDate;

    return-void
.end method


# virtual methods
.method public final onDateSet(Landroid/widget/DatePicker;III)V
    .registers 5

    add-int/lit8 p3, p3, 0x1

    .line 34
    invoke-static {p2, p3, p4}, Ljava/time/LocalDate;->of(III)Ljava/time/LocalDate;

    move-result-object p1

    iget-object p0, p0, Lcom/etherealnymph/courseflow/Pickers$$ExternalSyntheticLambda1;->f$0:Lcom/etherealnymph/courseflow/Pickers$OnDate;

    invoke-interface {p0, p1}, Lcom/etherealnymph/courseflow/Pickers$OnDate;->picked(Ljava/time/LocalDate;)V

    return-void
.end method
