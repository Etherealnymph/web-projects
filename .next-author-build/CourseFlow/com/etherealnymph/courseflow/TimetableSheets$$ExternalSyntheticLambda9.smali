.class public final synthetic Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda9;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Lcom/etherealnymph/courseflow/Pickers$OnTime;


# instance fields
.field public final synthetic $r8$classId:I

.field public final synthetic f$0:Lcom/etherealnymph/courseflow/Store$Segment;

.field public final synthetic f$1:[Ljava/lang/Runnable;


# direct methods
.method public synthetic constructor <init>(Lcom/etherealnymph/courseflow/Store$Segment;[Ljava/lang/Runnable;I)V
    .registers 4

    .line 0
    iput p3, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda9;->$r8$classId:I

    iput-object p1, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda9;->f$0:Lcom/etherealnymph/courseflow/Store$Segment;

    iput-object p2, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda9;->f$1:[Ljava/lang/Runnable;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public final picked(II)V
    .registers 6

    iget v0, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda9;->$r8$classId:I

    iget-object v1, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda9;->f$1:[Ljava/lang/Runnable;

    const/4 v2, 0x0

    iget-object p0, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda9;->f$0:Lcom/etherealnymph/courseflow/Store$Segment;

    packed-switch v0, :pswitch_data_2a

    goto :goto_1a

    :pswitch_b
    mul-int/lit8 p1, p1, 0x3c

    add-int/2addr p1, p2

    .line 700
    invoke-static {p1}, Lcom/etherealnymph/courseflow/Dates;->time(I)Ljava/lang/String;

    move-result-object p1

    iput-object p1, p0, Lcom/etherealnymph/courseflow/Store$Segment;->start:Ljava/lang/String;

    .line 701
    aget-object p0, v1, v2

    invoke-interface {p0}, Ljava/lang/Runnable;->run()V

    return-void

    :goto_1a
    mul-int/lit8 p1, p1, 0x3c

    add-int/2addr p1, p2

    .line 714
    invoke-static {p1}, Lcom/etherealnymph/courseflow/Dates;->time(I)Ljava/lang/String;

    move-result-object p1

    iput-object p1, p0, Lcom/etherealnymph/courseflow/Store$Segment;->end:Ljava/lang/String;

    .line 715
    aget-object p0, v1, v2

    invoke-interface {p0}, Ljava/lang/Runnable;->run()V

    return-void

    nop

    :pswitch_data_2a
    .packed-switch 0x0
        :pswitch_b
    .end packed-switch
.end method
