.class public final synthetic Lcom/etherealnymph/courseflow/Store$$ExternalSyntheticLambda0;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Ljava/util/function/ToIntFunction;


# instance fields
.field public final synthetic $r8$classId:I


# direct methods
.method public synthetic constructor <init>(I)V
    .registers 2

    .line 0
    iput p1, p0, Lcom/etherealnymph/courseflow/Store$$ExternalSyntheticLambda0;->$r8$classId:I

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public final applyAsInt(Ljava/lang/Object;)I
    .registers 4

    iget p0, p0, Lcom/etherealnymph/courseflow/Store$$ExternalSyntheticLambda0;->$r8$classId:I

    packed-switch p0, :pswitch_data_58

    goto :goto_4f

    :pswitch_6
    check-cast p1, Lcom/etherealnymph/courseflow/Store$Alarm;

    .line 86
    iget p0, p1, Lcom/etherealnymph/courseflow/Store$Alarm;->hour:I

    mul-int/lit8 p0, p0, 0x3c

    iget p1, p1, Lcom/etherealnymph/courseflow/Store$Alarm;->minute:I

    add-int/2addr p0, p1

    return p0

    .line 0
    :pswitch_10
    check-cast p1, Lcom/etherealnymph/courseflow/TimetableWeekView$Hit;

    sget p0, Lcom/etherealnymph/courseflow/TimetableWeekView;->$r8$clinit:I

    .line 117
    iget p0, p1, Lcom/etherealnymph/courseflow/TimetableWeekView$Hit;->startRow:I

    return p0

    .line 0
    :pswitch_17
    check-cast p1, Lcom/etherealnymph/courseflow/TimetableWeekView$Hit;

    sget p0, Lcom/etherealnymph/courseflow/TimetableWeekView;->$r8$clinit:I

    .line 116
    iget p0, p1, Lcom/etherealnymph/courseflow/TimetableWeekView$Hit;->column:I

    return p0

    .line 0
    :pswitch_1e
    check-cast p1, Lcom/etherealnymph/courseflow/AgendaScreen$Occ;

    .line 616
    iget-object p0, p1, Lcom/etherealnymph/courseflow/AgendaScreen$Occ;->startSlot:Lcom/etherealnymph/courseflow/Store$TimeSlot;

    .line 103
    iget-object p0, p0, Lcom/etherealnymph/courseflow/Store$TimeSlot;->segments:Ljava/util/ArrayList;

    .line 103
    invoke-virtual {p0}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object p0

    const/16 p1, 0x5a0

    move v0, p1

    :goto_2b
    invoke-interface {p0}, Ljava/util/Iterator;->hasNext()Z

    move-result v1

    if-eqz v1, :cond_42

    invoke-interface {p0}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v1

    check-cast v1, Lcom/etherealnymph/courseflow/Store$Segment;

    iget-object v1, v1, Lcom/etherealnymph/courseflow/Store$Segment;->start:Ljava/lang/String;

    invoke-static {v1}, Lcom/etherealnymph/courseflow/Dates;->minutes(Ljava/lang/String;)I

    move-result v1

    invoke-static {v0, v1}, Ljava/lang/Math;->min(II)I

    move-result v0

    goto :goto_2b

    :cond_42
    if-ne v0, p1, :cond_45

    const/4 v0, 0x0

    :cond_45
    return v0

    .line 0
    :pswitch_46
    check-cast p1, Lcom/etherealnymph/courseflow/Store$Segment;

    .line 975
    iget-object p0, p1, Lcom/etherealnymph/courseflow/Store$Segment;->start:Ljava/lang/String;

    invoke-static {p0}, Lcom/etherealnymph/courseflow/Dates;->minutes(Ljava/lang/String;)I

    move-result p0

    return p0

    .line 0
    :goto_4f
    check-cast p1, Lcom/etherealnymph/courseflow/Store$Segment;

    .line 765
    iget-object p0, p1, Lcom/etherealnymph/courseflow/Store$Segment;->start:Ljava/lang/String;

    invoke-static {p0}, Lcom/etherealnymph/courseflow/Dates;->minutes(Ljava/lang/String;)I

    move-result p0

    return p0

    :pswitch_data_58
    .packed-switch 0x0
        :pswitch_46
        :pswitch_1e
        :pswitch_17
        :pswitch_10
        :pswitch_6
    .end packed-switch
.end method
