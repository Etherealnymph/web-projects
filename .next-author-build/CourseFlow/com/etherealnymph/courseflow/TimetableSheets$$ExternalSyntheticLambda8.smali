.class public final synthetic Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda8;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Landroid/view/View$OnClickListener;


# instance fields
.field public final synthetic $r8$classId:I

.field public final synthetic f$0:Lcom/etherealnymph/courseflow/MainActivity;

.field public final synthetic f$1:Lcom/etherealnymph/courseflow/Palette;

.field public final synthetic f$2:Lcom/etherealnymph/courseflow/Store$Segment;

.field public final synthetic f$3:[Ljava/lang/Runnable;


# direct methods
.method public synthetic constructor <init>(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Palette;Lcom/etherealnymph/courseflow/Store$Segment;[Ljava/lang/Runnable;I)V
    .registers 6

    .line 0
    iput p5, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda8;->$r8$classId:I

    iput-object p1, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda8;->f$0:Lcom/etherealnymph/courseflow/MainActivity;

    iput-object p2, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda8;->f$1:Lcom/etherealnymph/courseflow/Palette;

    iput-object p3, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda8;->f$2:Lcom/etherealnymph/courseflow/Store$Segment;

    iput-object p4, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda8;->f$3:[Ljava/lang/Runnable;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public final onClick(Landroid/view/View;)V
    .registers 7

    iget p1, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda8;->$r8$classId:I

    iget-object v0, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda8;->f$1:Lcom/etherealnymph/courseflow/Palette;

    iget-object v1, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda8;->f$0:Lcom/etherealnymph/courseflow/MainActivity;

    iget-object v2, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda8;->f$3:[Ljava/lang/Runnable;

    iget-object p0, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda8;->f$2:Lcom/etherealnymph/courseflow/Store$Segment;

    packed-switch p1, :pswitch_data_2e

    goto :goto_1e

    .line 699
    :pswitch_e
    iget-object p1, p0, Lcom/etherealnymph/courseflow/Store$Segment;->start:Ljava/lang/String;

    invoke-static {p1}, Ljava/time/LocalTime;->parse(Ljava/lang/CharSequence;)Ljava/time/LocalTime;

    move-result-object p1

    new-instance v3, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda9;

    const/4 v4, 0x0

    invoke-direct {v3, p0, v2, v4}, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda9;-><init>(Lcom/etherealnymph/courseflow/Store$Segment;[Ljava/lang/Runnable;I)V

    invoke-static {v1, v0, p1, v3}, Lcom/etherealnymph/courseflow/Pickers;->time(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Palette;Ljava/time/LocalTime;Lcom/etherealnymph/courseflow/Pickers$OnTime;)V

    return-void

    .line 713
    :goto_1e
    iget-object p1, p0, Lcom/etherealnymph/courseflow/Store$Segment;->end:Ljava/lang/String;

    invoke-static {p1}, Ljava/time/LocalTime;->parse(Ljava/lang/CharSequence;)Ljava/time/LocalTime;

    move-result-object p1

    new-instance v3, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda9;

    const/4 v4, 0x1

    invoke-direct {v3, p0, v2, v4}, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda9;-><init>(Lcom/etherealnymph/courseflow/Store$Segment;[Ljava/lang/Runnable;I)V

    invoke-static {v1, v0, p1, v3}, Lcom/etherealnymph/courseflow/Pickers;->time(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Palette;Ljava/time/LocalTime;Lcom/etherealnymph/courseflow/Pickers$OnTime;)V

    return-void

    :pswitch_data_2e
    .packed-switch 0x0
        :pswitch_e
    .end packed-switch
.end method
