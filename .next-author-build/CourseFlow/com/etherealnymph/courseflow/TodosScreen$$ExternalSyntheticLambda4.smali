.class public final synthetic Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda4;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Ljava/lang/Runnable;


# instance fields
.field public final synthetic $r8$classId:I

.field public final synthetic f$0:Ljava/lang/Object;

.field public final synthetic f$1:Ljava/lang/Object;

.field public final synthetic f$2:Ljava/lang/Object;

.field public final synthetic f$3:Ljava/lang/Object;


# direct methods
.method public synthetic constructor <init>(Lcom/etherealnymph/courseflow/AlarmScreen;Landroid/widget/TextView;Landroid/os/Handler;[Ljava/lang/Runnable;)V
    .registers 6

    const/4 v0, 0x2

    iput v0, p0, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda4;->$r8$classId:I

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda4;->f$0:Ljava/lang/Object;

    iput-object p2, p0, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda4;->f$3:Ljava/lang/Object;

    iput-object p3, p0, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda4;->f$1:Ljava/lang/Object;

    iput-object p4, p0, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda4;->f$2:Ljava/lang/Object;

    return-void
.end method

.method public synthetic constructor <init>(Ljava/lang/Object;Ljava/lang/Object;Ljava/lang/Object;Ljava/lang/Object;I)V
    .registers 6

    .line 0
    iput p5, p0, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda4;->$r8$classId:I

    iput-object p1, p0, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda4;->f$0:Ljava/lang/Object;

    iput-object p2, p0, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda4;->f$1:Ljava/lang/Object;

    iput-object p3, p0, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda4;->f$2:Ljava/lang/Object;

    iput-object p4, p0, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda4;->f$3:Ljava/lang/Object;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public final run()V
    .registers 8

    iget v0, p0, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda4;->$r8$classId:I

    iget-object v1, p0, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda4;->f$3:Ljava/lang/Object;

    iget-object v2, p0, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda4;->f$2:Ljava/lang/Object;

    iget-object v3, p0, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda4;->f$1:Ljava/lang/Object;

    iget-object p0, p0, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda4;->f$0:Ljava/lang/Object;

    packed-switch v0, :pswitch_data_11e

    goto/16 :goto_df

    :pswitch_f
    check-cast p0, Lcom/etherealnymph/courseflow/Store;

    check-cast v3, Lcom/etherealnymph/courseflow/Store$Course;

    check-cast v2, Lcom/etherealnymph/courseflow/Sheet;

    check-cast v1, Lcom/etherealnymph/courseflow/MainActivity;

    .line 161
    iget-object v0, p0, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v0, v0, Lcom/etherealnymph/courseflow/Store$Data;->timetable:Lcom/etherealnymph/courseflow/Store$Vault;

    iget-object v0, v0, Lcom/etherealnymph/courseflow/Store$Vault;->verifierCipher:Ljava/lang/Object;

    check-cast v0, Ljava/util/ArrayList;

    invoke-virtual {v0, v3}, Ljava/util/ArrayList;->remove(Ljava/lang/Object;)Z

    .line 162
    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/Store;->save()V

    .line 163
    invoke-virtual {v2}, Lcom/etherealnymph/courseflow/Sheet;->dismiss()V

    .line 164
    invoke-virtual {v1}, Lcom/etherealnymph/courseflow/MainActivity;->refresh()V

    const-string p0, "\u8bfe\u7a0b\u5df2\u5220\u9664"

    .line 165
    invoke-static {v1, p0}, Lcom/etherealnymph/courseflow/Ui;->toast(Landroid/content/Context;Ljava/lang/String;)V

    return-void

    .line 0
    :pswitch_31
    check-cast p0, Lcom/etherealnymph/courseflow/AlarmScreen;

    check-cast v1, Landroid/widget/TextView;

    check-cast v3, Landroid/os/Handler;

    check-cast v2, [Ljava/lang/Runnable;

    invoke-static {p0, v1, v3, v2}, Lcom/etherealnymph/courseflow/AlarmScreen;->$r8$lambda$I1QYbtmRh0R9GfF8q8FsIH6RBmg(Lcom/etherealnymph/courseflow/AlarmScreen;Landroid/widget/TextView;Landroid/os/Handler;[Ljava/lang/Runnable;)V

    return-void

    :pswitch_3d
    check-cast p0, Lcom/etherealnymph/courseflow/NotesScreen;

    check-cast v3, Landroid/widget/LinearLayout;

    check-cast v2, [I

    check-cast v1, [Ljava/lang/Runnable;

    invoke-static {p0, v3, v2, v1}, Lcom/etherealnymph/courseflow/NotesScreen;->$r8$lambda$S_4O9CwcwlAGztKDjvnv0210Z6s(Lcom/etherealnymph/courseflow/NotesScreen;Landroid/widget/LinearLayout;[I[Ljava/lang/Runnable;)V

    return-void

    :pswitch_49
    check-cast p0, Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;

    check-cast v3, Landroid/widget/EditText;

    check-cast v2, Lcom/etherealnymph/courseflow/RichEditText;

    check-cast v1, Landroid/widget/TextView;

    .line 409
    iget-boolean v0, p0, Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;->userTouched:Z

    if-eqz v0, :cond_57

    goto/16 :goto_de

    .line 410
    :cond_57
    invoke-virtual {v3}, Landroid/widget/EditText;->getText()Landroid/text/Editable;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/Object;->toString()Ljava/lang/String;

    move-result-object v0

    invoke-virtual {v2}, Landroid/widget/EditText;->getText()Landroid/text/Editable;

    move-result-object v2

    invoke-virtual {v2}, Ljava/lang/Object;->toString()Ljava/lang/String;

    move-result-object v2

    new-instance v3, Ljava/lang/StringBuilder;

    invoke-direct {v3}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v3, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string v0, " "

    invoke-virtual {v3, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v3, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v3}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v2

    .line 411
    invoke-static {v2}, Lcom/etherealnymph/courseflow/TimeTextParser;->parse(Ljava/lang/String;)J

    move-result-wide v2

    const-wide/16 v4, 0x0

    cmp-long v4, v2, v4

    if-lez v4, :cond_de

    .line 413
    invoke-virtual {p0, v2, v3}, Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;->setMoment(J)V

    .line 142
    invoke-static {v2, v3}, Lcom/etherealnymph/courseflow/Dates;->dateOf(J)Ljava/time/LocalDate;

    move-result-object p0

    .line 143
    invoke-virtual {p0}, Ljava/time/LocalDate;->getYear()I

    move-result v4

    invoke-static {p0}, Lcom/etherealnymph/courseflow/Dates;->monthDay(Ljava/time/LocalDate;)Ljava/lang/String;

    move-result-object v5

    .line 42
    invoke-virtual {p0}, Ljava/time/LocalDate;->getDayOfWeek()Ljava/time/DayOfWeek;

    move-result-object p0

    invoke-virtual {p0}, Ljava/time/DayOfWeek;->getValue()I

    move-result p0

    .line 143
    invoke-static {p0}, Lcom/etherealnymph/courseflow/Dates;->weekFull(I)Ljava/lang/String;

    move-result-object p0

    invoke-static {v2, v3}, Lcom/etherealnymph/courseflow/Dates;->timeOf(J)Ljava/time/LocalTime;

    move-result-object v2

    invoke-static {v2}, Lcom/etherealnymph/courseflow/Dates;->time(Ljava/time/LocalTime;)Ljava/lang/String;

    move-result-object v2

    new-instance v3, Ljava/lang/StringBuilder;

    invoke-direct {v3}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v3, v4}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    const-string v4, "\u5e74"

    invoke-virtual {v3, v4}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v3, v5}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v3, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v3, p0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v3, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v3, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v3}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p0

    .line 414
    new-instance v0, Ljava/lang/StringBuilder;

    const-string v2, "\u5df2\u8bc6\u522b\u65f6\u95f4\uff1a"

    invoke-direct {v0, v2}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v0, p0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string p0, "\uff08\u53ef\u4fee\u6539\uff09"

    invoke-virtual {v0, p0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p0

    invoke-virtual {v1, p0}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V

    :cond_de
    :goto_de
    return-void

    .line 0
    :goto_df
    check-cast p0, Lcom/etherealnymph/courseflow/Store;

    check-cast v3, Lcom/etherealnymph/courseflow/Store$TimeSlot;

    check-cast v2, Ljava/lang/Runnable;

    check-cast v1, Lcom/etherealnymph/courseflow/MainActivity;

    .line 650
    iget-object v0, p0, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v0, v0, Lcom/etherealnymph/courseflow/Store$Data;->timetable:Lcom/etherealnymph/courseflow/Store$Vault;

    iget-object v0, v0, Lcom/etherealnymph/courseflow/Store$Vault;->notes:Ljava/util/ArrayList;

    invoke-virtual {v0, v3}, Ljava/util/ArrayList;->remove(Ljava/lang/Object;)Z

    .line 651
    iget-object v0, p0, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v0, v0, Lcom/etherealnymph/courseflow/Store$Data;->timetable:Lcom/etherealnymph/courseflow/Store$Vault;

    iget-object v0, v0, Lcom/etherealnymph/courseflow/Store$Vault;->verifierCipher:Ljava/lang/Object;

    check-cast v0, Ljava/util/ArrayList;

    invoke-virtual {v0}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object v0

    :goto_fc
    invoke-interface {v0}, Ljava/util/Iterator;->hasNext()Z

    move-result v4

    if-eqz v4, :cond_114

    invoke-interface {v0}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v4

    check-cast v4, Lcom/etherealnymph/courseflow/Store$Course;

    .line 652
    iget-object v4, v4, Lcom/etherealnymph/courseflow/Store$Course;->sessions:Ljava/util/ArrayList;

    new-instance v5, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda11;

    const/4 v6, 0x3

    invoke-direct {v5, v6, v3}, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda11;-><init>(ILjava/lang/Object;)V

    invoke-virtual {v4, v5}, Ljava/util/ArrayList;->removeIf(Ljava/util/function/Predicate;)Z

    goto :goto_fc

    .line 654
    :cond_114
    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/Store;->save()V

    .line 655
    invoke-interface {v2}, Ljava/lang/Runnable;->run()V

    .line 656
    invoke-virtual {v1}, Lcom/etherealnymph/courseflow/MainActivity;->refresh()V

    return-void

    :pswitch_data_11e
    .packed-switch 0x0
        :pswitch_49
        :pswitch_3d
        :pswitch_31
        :pswitch_f
    .end packed-switch
.end method
