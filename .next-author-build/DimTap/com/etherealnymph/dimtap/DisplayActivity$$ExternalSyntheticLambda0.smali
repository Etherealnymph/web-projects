.class public final synthetic Lcom/etherealnymph/dimtap/DisplayActivity$$ExternalSyntheticLambda0;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Landroid/content/DialogInterface$OnDismissListener;


# instance fields
.field public final synthetic f$0:Lcom/etherealnymph/dimtap/DisplayActivity;


# direct methods
.method public synthetic constructor <init>(Lcom/etherealnymph/dimtap/DisplayActivity;)V
    .registers 2

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, Lcom/etherealnymph/dimtap/DisplayActivity$$ExternalSyntheticLambda0;->f$0:Lcom/etherealnymph/dimtap/DisplayActivity;

    return-void
.end method


# virtual methods
.method public final onDismiss(Landroid/content/DialogInterface;)V
    .registers 2

    sget p1, Lcom/etherealnymph/dimtap/DisplayActivity;->$r8$clinit:I

    .line 22
    iget-object p0, p0, Lcom/etherealnymph/dimtap/DisplayActivity$$ExternalSyntheticLambda0;->f$0:Lcom/etherealnymph/dimtap/DisplayActivity;

    invoke-virtual {p0}, Landroid/app/Activity;->finish()V

    return-void
.end method
