.class public final synthetic Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock$$ExternalSyntheticLambda1;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Lcom/etherealnymph/courseflow/Pickers$OnTime;
.implements Lcom/etherealnymph/courseflow/Pickers$OnDate;


# instance fields
.field public final synthetic f$0:Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;


# direct methods
.method public synthetic constructor <init>(Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;)V
    .registers 2

    .line 0
    iput-object p1, p0, Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock$$ExternalSyntheticLambda1;->f$0:Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public final picked(II)V
    .registers 3

    .line 604
    iget-object p0, p0, Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock$$ExternalSyntheticLambda1;->f$0:Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;

    iput p1, p0, Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;->hour:I

    .line 605
    iput p2, p0, Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;->minute:I

    const/4 p1, 0x1

    .line 606
    iput-boolean p1, p0, Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;->userTouched:Z

    .line 607
    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;->update()V

    return-void
.end method

.method public final picked(Ljava/time/LocalDate;)V
    .registers 2

    .line 596
    iget-object p0, p0, Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock$$ExternalSyntheticLambda1;->f$0:Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;

    iput-object p1, p0, Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;->date:Ljava/time/LocalDate;

    const/4 p1, 0x1

    .line 597
    iput-boolean p1, p0, Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;->userTouched:Z

    .line 598
    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;->update()V

    return-void
.end method
