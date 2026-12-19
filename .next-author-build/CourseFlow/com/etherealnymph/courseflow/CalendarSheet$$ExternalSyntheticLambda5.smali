.class public final synthetic Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda5;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Lcom/etherealnymph/courseflow/Pickers$OnDate;


# instance fields
.field public final synthetic $r8$classId:I

.field public final synthetic f$0:[Ljava/time/LocalDate;

.field public final synthetic f$1:Landroid/widget/TextView;


# direct methods
.method public synthetic constructor <init>([Ljava/time/LocalDate;Landroid/widget/TextView;I)V
    .registers 4

    .line 0
    iput p3, p0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda5;->$r8$classId:I

    iput-object p1, p0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda5;->f$0:[Ljava/time/LocalDate;

    iput-object p2, p0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda5;->f$1:Landroid/widget/TextView;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public final picked(Ljava/time/LocalDate;)V
    .registers 5

    iget v0, p0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda5;->$r8$classId:I

    iget-object v1, p0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda5;->f$1:Landroid/widget/TextView;

    iget-object p0, p0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda5;->f$0:[Ljava/time/LocalDate;

    const/4 v2, 0x0

    packed-switch v0, :pswitch_data_54

    goto :goto_35

    .line 198
    :pswitch_b
    aput-object p1, p0, v2

    .line 199
    invoke-static {p1}, Lcom/etherealnymph/courseflow/Dates;->date(Ljava/time/LocalDate;)Ljava/lang/String;

    move-result-object p0

    .line 42
    invoke-virtual {p1}, Ljava/time/LocalDate;->getDayOfWeek()Ljava/time/DayOfWeek;

    move-result-object p1

    invoke-virtual {p1}, Ljava/time/DayOfWeek;->getValue()I

    move-result p1

    .line 199
    invoke-static {p1}, Lcom/etherealnymph/courseflow/Dates;->weekFull(I)Ljava/lang/String;

    move-result-object p1

    new-instance v0, Ljava/lang/StringBuilder;

    invoke-direct {v0}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v0, p0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string p0, " \u00b7 "

    invoke-virtual {v0, p0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v0, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p0

    invoke-virtual {v1, p0}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V

    return-void

    .line 44
    :goto_35
    invoke-static {p1}, Lcom/etherealnymph/courseflow/Dates;->mondayOf(Ljava/time/LocalDate;)Ljava/time/LocalDate;

    move-result-object p1

    aput-object p1, p0, v2

    .line 45
    invoke-static {p1}, Lcom/etherealnymph/courseflow/Dates;->date(Ljava/time/LocalDate;)Ljava/lang/String;

    move-result-object p0

    new-instance p1, Ljava/lang/StringBuilder;

    invoke-direct {p1}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {p1, p0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string p0, "  \u00b7  \u5468\u4e00"

    invoke-virtual {p1, p0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {p1}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p0

    invoke-virtual {v1, p0}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V

    return-void

    :pswitch_data_54
    .packed-switch 0x0
        :pswitch_b
    .end packed-switch
.end method
