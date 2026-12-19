.class public final synthetic Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda7;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Landroid/view/View$OnClickListener;


# instance fields
.field public final synthetic $r8$classId:I

.field public final synthetic f$0:[Ljava/time/LocalDate;

.field public final synthetic f$1:Ljava/time/LocalDate;

.field public final synthetic f$2:[Ljava/lang/Runnable;


# direct methods
.method public synthetic constructor <init>([Ljava/time/LocalDate;Ljava/time/LocalDate;[Ljava/lang/Runnable;I)V
    .registers 5

    .line 0
    iput p4, p0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda7;->$r8$classId:I

    iput-object p1, p0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda7;->f$0:[Ljava/time/LocalDate;

    iput-object p2, p0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda7;->f$1:Ljava/time/LocalDate;

    iput-object p3, p0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda7;->f$2:[Ljava/lang/Runnable;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public final onClick(Landroid/view/View;)V
    .registers 7

    iget p1, p0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda7;->$r8$classId:I

    iget-object v0, p0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda7;->f$2:[Ljava/lang/Runnable;

    const/4 v1, 0x0

    iget-object v2, p0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda7;->f$0:[Ljava/time/LocalDate;

    iget-object p0, p0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda7;->f$1:Ljava/time/LocalDate;

    const-wide/16 v3, 0x1

    packed-switch p1, :pswitch_data_28

    goto :goto_1b

    .line 38
    :pswitch_f
    invoke-virtual {p0, v3, v4}, Ljava/time/LocalDate;->minusMonths(J)Ljava/time/LocalDate;

    move-result-object p0

    aput-object p0, v2, v1

    .line 39
    aget-object p0, v0, v1

    invoke-interface {p0}, Ljava/lang/Runnable;->run()V

    return-void

    .line 56
    :goto_1b
    invoke-virtual {p0, v3, v4}, Ljava/time/LocalDate;->plusMonths(J)Ljava/time/LocalDate;

    move-result-object p0

    aput-object p0, v2, v1

    .line 57
    aget-object p0, v0, v1

    invoke-interface {p0}, Ljava/lang/Runnable;->run()V

    return-void

    nop

    :pswitch_data_28
    .packed-switch 0x0
        :pswitch_f
    .end packed-switch
.end method
