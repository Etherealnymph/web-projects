.class public final synthetic Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock$$ExternalSyntheticLambda0;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Landroid/view/View$OnClickListener;


# instance fields
.field public final synthetic $r8$classId:I

.field public final synthetic f$0:Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;


# direct methods
.method public synthetic constructor <init>(Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;I)V
    .registers 3

    .line 0
    iput p2, p0, Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock$$ExternalSyntheticLambda0;->$r8$classId:I

    iput-object p1, p0, Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock$$ExternalSyntheticLambda0;->f$0:Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public final onClick(Landroid/view/View;)V
    .registers 5

    iget p1, p0, Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock$$ExternalSyntheticLambda0;->$r8$classId:I

    iget-object p0, p0, Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock$$ExternalSyntheticLambda0;->f$0:Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;

    packed-switch p1, :pswitch_data_4e

    goto :goto_2e

    .line 594
    :pswitch_8
    iget-boolean p1, p0, Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;->enabled:Z

    if-nez p1, :cond_d

    goto :goto_21

    .line 595
    :cond_d
    iget-object p1, p0, Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;->this$0:Lcom/etherealnymph/courseflow/TodosScreen;

    invoke-static {p1}, Lcom/etherealnymph/courseflow/TodosScreen;->-$$Nest$fgeta(Lcom/etherealnymph/courseflow/TodosScreen;)Lcom/etherealnymph/courseflow/MainActivity;

    move-result-object v0

    invoke-static {p1}, Lcom/etherealnymph/courseflow/TodosScreen;->-$$Nest$fgetp(Lcom/etherealnymph/courseflow/TodosScreen;)Lcom/etherealnymph/courseflow/Palette;

    move-result-object p1

    iget-object v1, p0, Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;->date:Ljava/time/LocalDate;

    new-instance v2, Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock$$ExternalSyntheticLambda1;

    invoke-direct {v2, p0}, Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock$$ExternalSyntheticLambda1;-><init>(Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;)V

    invoke-static {v0, p1, v1, v2}, Lcom/etherealnymph/courseflow/Pickers;->date(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Palette;Ljava/time/LocalDate;Lcom/etherealnymph/courseflow/Pickers$OnDate;)V

    :goto_21
    return-void

    .line 589
    :pswitch_22
    iget-boolean p1, p0, Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;->enabled:Z

    const/4 v0, 0x1

    xor-int/2addr p1, v0

    iput-boolean p1, p0, Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;->enabled:Z

    .line 590
    iput-boolean v0, p0, Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;->userTouched:Z

    .line 591
    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;->update()V

    return-void

    .line 602
    :goto_2e
    iget-boolean p1, p0, Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;->enabled:Z

    if-nez p1, :cond_33

    goto :goto_4d

    .line 603
    :cond_33
    iget-object p1, p0, Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;->this$0:Lcom/etherealnymph/courseflow/TodosScreen;

    invoke-static {p1}, Lcom/etherealnymph/courseflow/TodosScreen;->-$$Nest$fgeta(Lcom/etherealnymph/courseflow/TodosScreen;)Lcom/etherealnymph/courseflow/MainActivity;

    move-result-object v0

    invoke-static {p1}, Lcom/etherealnymph/courseflow/TodosScreen;->-$$Nest$fgetp(Lcom/etherealnymph/courseflow/TodosScreen;)Lcom/etherealnymph/courseflow/Palette;

    move-result-object p1

    iget v1, p0, Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;->hour:I

    iget v2, p0, Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;->minute:I

    invoke-static {v1, v2}, Ljava/time/LocalTime;->of(II)Ljava/time/LocalTime;

    move-result-object v1

    new-instance v2, Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock$$ExternalSyntheticLambda1;

    invoke-direct {v2, p0}, Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock$$ExternalSyntheticLambda1;-><init>(Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;)V

    invoke-static {v0, p1, v1, v2}, Lcom/etherealnymph/courseflow/Pickers;->time(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Palette;Ljava/time/LocalTime;Lcom/etherealnymph/courseflow/Pickers$OnTime;)V

    :goto_4d
    return-void

    :pswitch_data_4e
    .packed-switch 0x0
        :pswitch_22
        :pswitch_8
    .end packed-switch
.end method
